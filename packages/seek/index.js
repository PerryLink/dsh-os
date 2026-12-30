/**
 * dsh-seek — cross-source evidence search for DeepSeek Harness.
 *
 * 0.5.0 adds the `trace` provider (through dsh-trace's `ctx.trace`): memory hits
 * map to `dsh://trace/<record-id>`, carry `resolvable: true` and `tainted: true`,
 * and resolve by id with the stored text. Auto-registration now covers
 * `locator`, `memento` and `trace`; providers mounted after Seek are picked up
 * by the next `seek_search`/`seek_resolve`/`seek_providers` call.
 *
 * 0.4.0 adds an `os.result/v1` envelope to `seek_search` (default limit 10,
 * max 50, `page`/`truncated`/`next`/`error`) while keeping the legacy
 * `{ query, hits, total, errors }` fields.
 *
 * `ctx.evidence` fans one query out to named providers, normalizes and
 * deduplicates their hits, and returns a partial result plus per-provider
 * errors. It also routes one `dsh://` ref to the matching provider's optional
 * `resolve` (0.3.0).
 * @module dsh-seek
 */

import { registerDefaultProviders } from './lib/providers/index.js'
import { askResolve, normalizeResolution, resolutionError } from './lib/resolve.js'
import { createTools } from './lib/tools.js'

/** Cordis plugin name. */
export const name = 'dsh-seek'

/** The host tool registry is only needed for the two agent tools. */
export const inject = ['tools']

const DEFAULT_LIMIT = 10
const MAX_LIMIT = 100
/** Fetch window used by `searchPage` so an offset page has candidates to skip. */
const MAX_FETCH_LIMIT = 500
/** Default per-provider budget; a hanging provider never blocks the query for longer. */
export const DEFAULT_TIMEOUT_MS = 10_000
/** Refs longer than this are rejected instead of being passed around as evidence. */
export const MAX_REF_LENGTH = 512

/** Provider names use the same token grammar as the `<source>` ref segment. */
const SOURCE_PATTERN = /^[a-z][a-z0-9._-]{0,63}$/

/** `dsh://<source>/<id>`, where id is one or more non-empty path segments. */
const REF_PATTERN = /^dsh:\/\/([a-z][a-z0-9._-]{0,63})\/([^\s/?#]+(?:\/[^\s/?#]+)*)$/

function fail(code, message) {
  return Object.assign(new Error(message), { code })
}

function plainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function messageOf(error) {
  if (error instanceof Error) return error.message
  if (plainObject(error) && typeof error.message === 'string') return error.message
  return String(error)
}

/**
 * Parse and validate a `dsh://<source>/<id>` ref. Empty, overlong, malformed
 * and dot-segment (`..`) ids are rejected.
 * @param {unknown} ref
 * @returns {{ source: string, id: string } | undefined}
 */
export function parseRef(ref) {
  if (typeof ref !== 'string' || ref.length === 0 || ref.length > MAX_REF_LENGTH) return undefined
  const match = REF_PATTERN.exec(ref)
  if (match === null) return undefined
  if (match[2].split('/').some(segment => segment === '.' || segment === '..')) return undefined
  return { source: match[1], id: match[2] }
}

/** Validate the caller's per-provider timeout; invalid values fail closed. */
function timeoutOf(value) {
  if (value === undefined) return DEFAULT_TIMEOUT_MS
  if (!Number.isInteger(value) || value < 1) {
    throw fail('invalid_timeout', 'seek: timeoutMs must be a positive integer')
  }
  return value
}

/** Validate the caller's cancellation signal, if one was supplied. */
function signalOf(value) {
  if (value === undefined) return undefined
  if (!(value instanceof AbortSignal)) {
    throw fail('invalid_signal', 'seek: signal must be an AbortSignal')
  }
  return value
}

const abortedError = () => fail('aborted', 'seek: search aborted')

/** Normalize the caller's limit; invalid explicit values fail closed. */
function limitOf(value) {
  if (value === undefined) return DEFAULT_LIMIT
  if (!Number.isInteger(value) || value < 1) {
    throw fail('invalid_limit', 'seek: limit must be a positive integer')
  }
  return Math.min(value, MAX_LIMIT)
}

/** Normalize a page offset; only used by `searchPage`. */
function offsetOf(value) {
  if (value === undefined) return 0
  if (!Number.isInteger(value) || value < 0) {
    throw fail('invalid_offset', 'seek: offset must be a non-negative integer')
  }
  return value
}

/**
 * Validate one provider hit and reduce it to the documented shape. Invalid
 * refs and ref/source mismatches are dropped by the caller and reported.
 */
function normalizeHit(value) {
  if (!plainObject(value)) return undefined
  const parsed = parseRef(value.ref)
  if (parsed === undefined) return undefined
  if (value.source !== undefined && value.source !== parsed.source) return undefined

  const hit = {
    ref: value.ref,
    source: parsed.source,
    title: typeof value.title === 'string' ? value.title : '',
    snippet: typeof value.snippet === 'string' ? value.snippet : '',
    // Every provider result crosses a trust boundary (files, memory, remote
    // sources), so a provider cannot opt a hit out of the taint label.
    tainted: true,
    taintSource: parsed.source,
  }
  if (typeof value.score === 'number' && Number.isFinite(value.score)) hit.score = value.score
  if (value.freshness !== undefined) hit.freshness = value.freshness
  return hit
}

/** Missing scores sort as zero. */
function scoreOf(hit) {
  return hit.score ?? 0
}

/**
 * Call one provider under a hard per-provider budget. The provider receives
 * `{ limit, signal, timeoutMs, cwd, agentKey, agent }`; `signal` is the caller's
 * signal combined with `AbortSignal.timeout(timeoutMs)`, so a cooperative
 * provider can stop its own work, and racing that signal bounds even a provider
 * that ignores it.
 */
async function askProvider(provider, text, { limit, timeoutMs, signal, cwd, agentKey, agent }) {
  const deadline = AbortSignal.timeout(timeoutMs)
  const controller = signal === undefined ? undefined : new AbortController()
  const listeners = []
  if (controller !== undefined) {
    for (const s of [deadline, signal]) {
      if (s.aborted) {
        controller.abort(s.reason)
        break
      }
      const onAbort = () => controller.abort(s.reason)
      s.addEventListener('abort', onAbort, { once: true })
      listeners.push([s, onAbort])
    }
  }
  const budget = controller !== undefined ? controller.signal : deadline
  const timedOut = () => fail('provider_timeout', `seek: provider "${provider.name}" timed out after ${timeoutMs} ms`)
  try {
    if (budget.aborted) throw deadline.aborted ? timedOut() : abortedError()
    const work = Promise.resolve().then(() => provider.search(text, { limit, signal: budget, timeoutMs, cwd, agentKey, agent }))
    let onBudgetAbort
    const failure = new Promise((_, reject) => {
      onBudgetAbort = () => reject(deadline.aborted ? timedOut() : abortedError())
      budget.addEventListener('abort', onBudgetAbort, { once: true })
    })
    try {
      return await Promise.race([work, failure])
    } finally {
      if (onBudgetAbort) budget.removeEventListener('abort', onBudgetAbort)
    }
  } finally {
    for (const [s, onAbort] of listeners) s.removeEventListener('abort', onAbort)
  }
}

/** Named provider registry and fan-out search exposed to plugins as `ctx.evidence`. */
export class SeekService {
  #providers = new Map()
  #unavailable = new Map()
  #fiberSignal

  constructor({ fiberSignal } = {}) {
    this.#fiberSignal = fiberSignal instanceof AbortSignal ? fiberSignal : undefined
  }

  async #withEffectiveSignal(callerSignal, fn) {
    if (!this.#fiberSignal || !callerSignal) {
      return await fn(callerSignal ?? this.#fiberSignal)
    }
    const controller = new AbortController()
    const listeners = []
    for (const s of [this.#fiberSignal, callerSignal]) {
      if (s.aborted) {
        controller.abort(s.reason)
        break
      }
      const onAbort = () => controller.abort(s.reason)
      s.addEventListener('abort', onAbort, { once: true })
      listeners.push([s, onAbort])
    }
    try {
      return await fn(controller.signal)
    } finally {
      for (const [s, onAbort] of listeners) s.removeEventListener('abort', onAbort)
    }
  }

  /**
   * Register `{ name, search(query, opts) }`. Returns a disposer.
   *
   * An auto-registered first-party provider (`builtin: true`, set only by
   * `registerDefaultProviders`) may be replaced by a later manual registration
   * of the same name; every other duplicate throws `provider_exists`.
   * @throws {Error} `invalid_provider` or `provider_exists`.
   */
  registerProvider(provider, options = {}) {
    if (!plainObject(provider)) {
      throw fail('invalid_provider', 'seek: provider must be an object')
    }
    if (typeof provider.name !== 'string' || !SOURCE_PATTERN.test(provider.name)) {
      throw fail('invalid_provider', `seek: invalid provider name: ${String(provider.name)}`)
    }
    if (typeof provider.search !== 'function') {
      throw fail('invalid_provider', `seek: provider "${provider.name}" requires a search function`)
    }
    if (provider.resolve !== undefined && typeof provider.resolve !== 'function') {
      throw fail('invalid_provider', `seek: provider "${provider.name}" resolve must be a function`)
    }
    const builtin = plainObject(options) && options.builtin === true
    const existing = this.#providers.get(provider.name)
    if (existing !== undefined && existing.builtin !== true) {
      throw fail('provider_exists', `seek: provider "${provider.name}" is already registered`)
    }

    const entry = Object.freeze({
      name: provider.name,
      search: provider.search.bind(provider),
      ...(typeof provider.resolve === 'function' ? { resolve: provider.resolve.bind(provider) } : {}),
      ...(builtin ? { builtin: true } : {}),
    })
    this.#providers.set(entry.name, entry)
    this.#unavailable.delete(entry.name)
    return () => (this.#providers.get(entry.name) === entry ? this.#providers.delete(entry.name) : false)
  }

  /**
   * Record (or, with `reason === undefined`, clear) why a first-party source is
   * unavailable, so `seek_providers` can explain missing dependencies.
   */
  noteSource(name, reason) {
    if (typeof name !== 'string' || name === '') return
    if (reason === undefined) this.#unavailable.delete(name)
    else this.#unavailable.set(name, Object.freeze({ name, status: 'unavailable', reason: String(reason) }))
  }

  /** Ready providers first, then unavailable first-party sources with reasons. */
  sources() {
    const ready = this.providers().map(name => ({ name, status: 'ready' }))
    const missing = [...this.#unavailable.values()].filter(source => !this.#providers.has(source.name))
    return [...ready, ...missing]
  }

  /** Remove a provider by name; true when it existed. */
  unregisterProvider(name) {
    return this.#providers.delete(name)
  }

  /** Registered provider names, in registration order. */
  providers() {
    return [...this.#providers.keys()]
  }

  /**
   * Query selected providers in parallel.
   *
   * Every provider is bounded by `timeoutMs` (default 10 s): it receives
   * `{ limit, signal, timeoutMs, cwd, agentKey, agent }`, where `signal` aborts
   * at the deadline or when the caller aborts. A provider that times out,
   * rejects, aborts or returns a malformed shape only adds one `errors` entry;
   * it never blocks the merged result. Hits are keyed by `ref`; the
   * highest-scoring duplicate wins.
   * The merged list is sorted by score descending and then source, and
   * truncated to `limit`.
   *
   * @param {string} query
   * @param {{ sources?: string[], limit?: number, timeoutMs?: number, signal?: AbortSignal,
   *   cwd?: string, agentKey?: string, agent?: object }} [options]
   * @returns {Promise<{ query: string, hits: object[], total: number, errors: object[] }>}
   */
  async search(query, options = {}) {
    const result = await this.searchPage(query, plainObject(options) ? { ...options, probe: false } : options)
    return { query: result.query, hits: result.hits, total: result.total, errors: result.errors }
  }

  /**
   * `search` plus `matched` (the deduplicated count before the page window) and
   * an `offset` option, used by the tool envelope for paging.
   */
  async searchPage(query, options = {}) {
    if (typeof query !== 'string' || query.trim() === '') {
      throw fail('invalid_query', 'seek: query must be a non-empty string')
    }
    if (!plainObject(options)) {
      throw fail('invalid_options', 'seek: options must be an object')
    }

    const text = query.trim()
    const limit = limitOf(options.limit)
    const offset = offsetOf(options.offset)
    const probe = options.probe === true ? 1 : 0
    const fetchLimit = Math.min(offset + limit + probe, MAX_FETCH_LIMIT)
    const timeoutMs = timeoutOf(options.timeoutMs)
    const caller = {
      cwd: typeof options.cwd === 'string' && options.cwd !== '' ? options.cwd : undefined,
      agentKey: typeof options.agentKey === 'string' ? options.agentKey : undefined,
      agent: options.agent,
    }
    const selected = this.#select(options.sources)
    const settled = await this.#withEffectiveSignal(signalOf(options.signal), async (signal) => {
      if (signal !== undefined && signal.aborted) throw abortedError()
      const results = await Promise.allSettled(
        selected.map(provider => askProvider(provider, text, { limit: fetchLimit, timeoutMs, signal, ...caller })),
      )
      if (signal !== undefined && signal.aborted) throw abortedError()
      return results
    })

    const errors = []
    const byRef = new Map()
    settled.forEach((outcome, index) => {
      const source = selected[index].name
      if (outcome.status === 'rejected') {
        const code = outcome.reason?.code
        errors.push({
          source,
          code: code === 'provider_timeout' || (typeof code === 'string' && code.startsWith('E_'))
            ? code
            : 'provider_failed',
          message: messageOf(outcome.reason),
        })
        return
      }
      if (!Array.isArray(outcome.value)) {
        errors.push({
          source,
          code: 'provider_failed',
          message: 'provider must return an array of hits',
        })
        return
      }

      let invalid = 0
      for (const raw of outcome.value) {
        const hit = normalizeHit(raw)
        if (hit === undefined) {
          invalid += 1
          continue
        }
        hit.resolvable = this.#canResolve(hit.source)
        const current = byRef.get(hit.ref)
        if (current === undefined || scoreOf(hit) > scoreOf(current)) byRef.set(hit.ref, hit)
      }
      if (invalid > 0) {
        errors.push({
          source,
          code: 'invalid_hit',
          message: `${invalid} hit(s) omitted: refs must use dsh://<source>/<id> (at most ${MAX_REF_LENGTH} characters) and match hit.source`,
        })
      }
    })

    const hits = [...byRef.values()].sort((a, b) => scoreOf(b) - scoreOf(a)
      || (a.source < b.source ? -1 : a.source > b.source ? 1 : 0))
    const page = hits.slice(offset, offset + limit)
    return { query: text, hits: page, total: page.length, matched: hits.length, errors }
  }

  /**
   * Resolve one `dsh://<source>/<id>` ref through its provider.
   *
   * A malformed ref or invalid options throw `E_INVALID_ARGUMENT`. A source
   * with no provider, or with a provider that has no `resolve`, returns
   * `{ found: false, status: "unsupported" }` instead of fabricating evidence.
   * Provider timeouts and failures are isolated into `status: "timeout"` or
   * `status: "error"` (with an `error` block); only caller cancellation is
   * rethrown. Successful results are
   * `{ ref, found, status, source, checkedAt, title?, freshness? }`.
   *
   * @param {string} ref - `dsh://<source>/<id>` ref.
   * @param {{ signal?: AbortSignal, timeoutMs?: number, cwd?: string,
   *   agentKey?: string, agent?: object }} [options]
   */
  async resolve(ref, options = {}) {
    const parsed = parseRef(ref)
    if (parsed === undefined) {
      throw fail('E_INVALID_ARGUMENT', `seek: invalid ref: ${String(ref).slice(0, 80)}`)
    }
    if (!plainObject(options)) {
      throw fail('E_INVALID_ARGUMENT', 'seek: resolve options must be an object')
    }
    const timeoutMs = timeoutOf(options.timeoutMs)
    const unsupported = {
      ref,
      found: false,
      status: 'unsupported',
      source: parsed.source,
      checkedAt: Date.now(),
    }
    return await this.#withEffectiveSignal(signalOf(options.signal), async (signal) => {
      if (signal !== undefined && signal.aborted) throw abortedError()
      const provider = this.#providers.get(parsed.source)
      if (provider === undefined || typeof provider.resolve !== 'function') return unsupported

      try {
        const value = await askResolve(provider, ref, {
          timeoutMs,
          signal,
          source: parsed.source,
          id: parsed.id,
          cwd: typeof options.cwd === 'string' && options.cwd !== '' ? options.cwd : undefined,
          agentKey: typeof options.agentKey === 'string' ? options.agentKey : undefined,
          agent: options.agent,
        })
        return normalizeResolution(ref, parsed.source, value)
      } catch (error) {
        if (signal !== undefined && signal.aborted) throw abortedError()
        const failure = resolutionError(error)
        return {
          ...unsupported,
          status: failure.code === 'provider_timeout' ? 'timeout' : 'error',
          error: failure,
        }
      }
    })
  }

  /** True when the source has a provider that implements `resolve`. */
  #canResolve(source) {
    return typeof this.#providers.get(source)?.resolve === 'function'
  }

  /** Snapshot the providers selected by `sources` (all when omitted). */
  #select(sources) {
    const providers = [...this.#providers.values()]
    if (sources === undefined) return providers
    if (!Array.isArray(sources) || sources.some(source => typeof source !== 'string')) {
      throw fail('invalid_sources', 'seek: sources must be an array of provider names')
    }
    const wanted = new Set(sources)
    return providers.filter(provider => wanted.has(provider.name))
  }
}

/**
 * Mount dsh-seek: provide `ctx.evidence`, auto-register available first-party
 * providers (missing optional plugins are reported, not fatal), and register
 * the agent tools (`seek_search`, `seek_resolve`, `seek_providers`,
 * `seek_register_defaults`).
 * @param {object} ctx - Cordis context with `provide` and `tools.register`.
 * @param {object} [_config] - Reserved; no Seek config in 0.5.0.
 */
export function apply(ctx, _config = {}) {
  const service = new SeekService({ fiberSignal: ctx.fiber?.signal })
  ctx.provide('evidence', service)
  registerDefaultProviders(ctx, service)
  if (ctx.tools && typeof ctx.tools.register === 'function') {
    const registerTools = () => {
      const disposers = createTools(ctx, service).map(definition => ctx.tools.register(definition))
      return () => {
        for (let i = disposers.length - 1; i >= 0; i -= 1) {
          if (typeof disposers[i] === 'function') disposers[i]()
        }
      }
    }
    if (typeof ctx.effect === 'function') ctx.effect(registerTools, 'dsh-os/seek: tools')
    else registerTools()
  }
  return service
}

export { registerDefaultProviders }
