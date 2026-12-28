// Helper block moved out of the runtime entry to keep index.js within the 450-line conformance cap.
import { DEFAULT_ESCALATION_CHAIN, DEFAULT_TTL_MS } from './constants.js'

const MAX_TEXT = 128
const CHAIN_DEFAULT_CHANNEL = level => (level >= 3 ? 'voice' : level === 2 ? 'webhook' : 'local')
const clone = value => structuredClone(value)
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

function fail(code, message) {
  throw Object.assign(new Error(message), { code })
}

function readText(value, field, code = 'E_INPUT', max = MAX_TEXT) {
  if (typeof value !== 'string' || value.trim() === '') fail(code, `${field} must be a non-empty string`)
  const text = value.trim()
  if (text.length > max) fail(code, `${field} must be at most ${max} characters`)
  return text
}

const readId = value => readText(value, 'id')

function readTimestamp(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    fail('E_INPUT', `${label} must be a finite non-negative timestamp`)
  }
  return value
}

function readTtl(value) {
  if (value === undefined || value === null) return DEFAULT_TTL_MS
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    fail('E_TTL', 'ttlMs must be a positive finite number of milliseconds')
  }
  return value
}

/** Accept a full replacement chain: numbers, or `{ level?, afterMs, channel? }`. */
function normalizeChain(input) {
  if (input === undefined || input === null) return DEFAULT_ESCALATION_CHAIN.map(entry => ({ ...entry }))
  if (!Array.isArray(input) || input.length === 0) fail('E_CHAIN', 'escalationChain must be a non-empty array')
  const entries = input.map((item, index) => {
    let level = index
    let afterMs
    let channel
    if (typeof item === 'number') afterMs = item
    else if (isObject(item)) {
      afterMs = item.afterMs ?? item.after ?? item.at
      if (item.level !== undefined) level = item.level
      channel = item.channel
    } else fail('E_CHAIN', `escalationChain[${index}] must be a number or an object`)
    if (!Number.isInteger(level) || level < 0) fail('E_CHAIN', `escalationChain[${index}].level must be an integer >= 0`)
    if (typeof afterMs !== 'number' || !Number.isFinite(afterMs) || afterMs < 0) {
      fail('E_CHAIN', `escalationChain[${index}].afterMs must be a finite number >= 0`)
    }
    channel = channel === undefined ? CHAIN_DEFAULT_CHANNEL(level) : readText(channel, 'channel', 'E_CHAIN', 64)
    return { level, afterMs, channel }
  })
  if (!entries.some(entry => entry.level === 0)) entries.push({ level: 0, afterMs: 0, channel: 'local' })
  const seen = new Set()
  for (const entry of entries) {
    if (seen.has(entry.level)) fail('E_CHAIN', `duplicate escalation level: ${entry.level}`)
    seen.add(entry.level)
  }
  return entries.sort((a, b) => a.afterMs - b.afterMs || a.level - b.level)
}

export { MAX_TEXT, CHAIN_DEFAULT_CHANNEL, clone, isObject, fail, readText, readId, readTimestamp, readTtl, normalizeChain }
