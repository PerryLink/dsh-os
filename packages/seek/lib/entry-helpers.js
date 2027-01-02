/**
 * Entry-point helpers for dsh-seek: ref parsing, option validation, hit
 * normalization, and the per-provider deadline budget. Extracted from index.js
 * to keep the runtime entry within the repository 450-line conformance cap.
 * @module dsh-seek/lib/entry-helpers
 */

export const DEFAULT_LIMIT = 10
export const MAX_LIMIT = 100
/** Fetch window used by `searchPage` so an offset page has candidates to skip. */
export const MAX_FETCH_LIMIT = 500
/** Default per-provider budget; a hanging provider never blocks the query for longer. */
export const DEFAULT_TIMEOUT_MS = 10_000
/** Refs longer than this are rejected instead of being passed around as evidence. */
export const MAX_REF_LENGTH = 512

/** Provider names use the same token grammar as the `<source>` ref segment. */
export const SOURCE_PATTERN = /^[a-z][a-z0-9._-]{0,63}$/

/** `dsh://<source>/<id>`, where id is one or more non-empty path segments. */
export const REF_PATTERN = /^dsh:\/\/([a-z][a-z0-9._-]{0,63})\/([^\s/?#]+(?:\/[^\s/?#]+)*)$/

export function fail(code, message) {
  return Object.assign(new Error(message), { code })
}

export function plainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function messageOf(error) {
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
export function timeoutOf(value) {
  if (value === undefined) return DEFAULT_TIMEOUT_MS
  if (!Number.isInteger(value) || value < 1) {
    throw fail('invalid_timeout', 'seek: timeoutMs must be a positive integer')
  }
  return value
}

/** Validate the caller's cancellation signal, if one was supplied. */
export function signalOf(value) {
  if (value === undefined) return undefined
  if (!(value instanceof AbortSignal)) {
    throw fail('invalid_signal', 'seek: signal must be an AbortSignal')
  }
  return value
}

export const abortedError = () => fail('aborted', 'seek: search aborted')

/** Normalize the caller's limit; invalid explicit values fail closed. */
export function limitOf(value) {
  if (value === undefined) return DEFAULT_LIMIT
  if (!Number.isInteger(value) || value < 1) {
    throw fail('invalid_limit', 'seek: limit must be a positive integer')
  }
  return Math.min(value, MAX_LIMIT)
}

/** Normalize a page offset; only used by `searchPage`. */
export function offsetOf(value) {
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
export function normalizeHit(value) {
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
export function scoreOf(hit) {
  return hit.score ?? 0
}

/**
 * Call one provider under a hard per-provider budget. The provider receives
 * `{ limit, signal, timeoutMs, cwd, agentKey, agent }`; `signal` is the caller's
 * signal combined with `AbortSignal.timeout(timeoutMs)`, so a cooperative
 * provider can stop its own work, and racing that signal bounds even a provider
 * that ignores it.
 */
export async function askProvider(provider, text, { limit, timeoutMs, signal, cwd, agentKey, agent }) {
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
