// Helper block moved out of the runtime entry to keep index.js within the 450-line conformance cap.
import { isDeepStrictEqual } from 'node:util'
import { createAgentSource } from './sources/agent.js'
import { createFsSource } from './sources/fs.js'
import { createWebhookSource } from './sources/webhook.js'

const TRIGGER_ID = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/
const FIELD = /^(?:payload\.)?[A-Za-z0-9_$]+(?:\.[A-Za-z0-9_$]+)*$/
const DEFAULT_MAX_RUNS = 1000

/** The real event sources shipped by 0.2.0, keyed by `startSource` type. */
const SOURCE_FACTORIES = Object.freeze({
  agent: createAgentSource,
  fs: createFsSource,
  webhook: createWebhookSource,
})

const TOOL_OUTPUT = {
  schema: { type: 'object', additionalProperties: true },
  render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
}

const fail = (code, message) => Object.assign(new Error(message), { code })
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key)

/** Declarative operators. `found` is false when the field path is missing. */
const OPERATORS = {
  eq: (actual, expected, found) => found && isDeepStrictEqual(actual, expected),
  neq: (actual, expected, found) => !found || !isDeepStrictEqual(actual, expected),
  in: (actual, expected, found) => found && expected.some(item => isDeepStrictEqual(item, actual)),
  nin: (actual, expected, found) => !found || !expected.some(item => isDeepStrictEqual(item, actual)),
  exists: (_actual, _expected, found) => found,
  gt: (actual, expected, found) => found && actual > expected,
  gte: (actual, expected, found) => found && actual >= expected,
  lt: (actual, expected, found) => found && actual < expected,
  lte: (actual, expected, found) => found && actual <= expected,
  contains: (actual, expected, found) => found && (typeof actual === 'string'
    ? actual.includes(expected)
    : Array.isArray(actual) && actual.some(item => isDeepStrictEqual(item, expected))),
  startsWith: (actual, expected, found) => found && typeof actual === 'string' && actual.startsWith(expected),
}
const LIST_OPERATORS = new Set(['in', 'nin'])

/** Resolve a dotted payload path. A leading `payload.` is accepted for symmetry. */
function lookup(payload, field) {
  const path = field.startsWith('payload.') ? field.slice('payload.'.length) : field
  let value = payload
  for (const key of path.split('.')) {
    if (value === null || typeof value !== 'object' || !own(value, key)) {
      return { found: false, value: undefined }
    }
    value = value[key]
  }
  return { found: true, value }
}

/** Compile a condition function or a `{ field, op, value }` DSL node. */
function compileCondition(condition) {
  if (condition === undefined || condition === null) return () => true
  if (typeof condition === 'function') return condition
  if (!plain(condition)) throw fail('invalid_condition', 'condition must be a function or a { field, op, value } object')
  const { field, op } = condition
  if (typeof field !== 'string' || !FIELD.test(field)) throw fail('invalid_condition', `invalid condition field: ${String(field)}`)
  if (typeof op !== 'string' || !own(OPERATORS, op)) throw fail('invalid_condition', `unknown condition op: ${String(op)}`)
  if (LIST_OPERATORS.has(op) && !Array.isArray(condition.value)) throw fail('invalid_condition', `condition op "${op}" requires an array value`)
  if (op !== 'exists' && !own(condition, 'value')) throw fail('invalid_condition', `condition op "${op}" requires a value`)
  const expected = condition.value
  const test = OPERATORS[op]
  return payload => {
    const { found, value } = lookup(payload, field)
    return Boolean(test(value, expected, found))
  }
}

/** Validate a registration and freeze the runtime trigger record. */
function buildTrigger(spec, actions) {
  if (!plain(spec)) throw fail('invalid_trigger', 'trigger must be an object')
  const { id, event } = spec
  if (typeof id !== 'string' || !TRIGGER_ID.test(id)) throw fail('invalid_trigger', `invalid trigger id: ${String(id)}`)
  if (typeof event !== 'string' || event.trim() === '' || event.includes('\0')) throw fail('invalid_trigger', `trigger "${id}" requires a non-empty event name`)
  const cooldownMs = spec.cooldownMs ?? 0
  if (typeof cooldownMs !== 'number' || !Number.isFinite(cooldownMs) || cooldownMs < 0) {
    throw fail('invalid_trigger', `trigger "${id}" cooldownMs must be a non-negative number`)
  }
  let action = spec.action
  let actionId
  if (typeof action === 'string') {
    actionId = action
    action = actions.get(action)
    if (action === undefined) throw fail('unknown_action', `unknown built-in action: ${actionId}`)
  }
  if (typeof action !== 'function') throw fail('invalid_trigger', `trigger "${id}" requires an action function or a built-in action id`)
  return Object.freeze({
    id,
    event,
    cooldownMs,
    action,
    actionId,
    condition: spec.condition ?? undefined,
    matches: compileCondition(spec.condition),
  })
}

export { TRIGGER_ID, FIELD, DEFAULT_MAX_RUNS, SOURCE_FACTORIES, TOOL_OUTPUT, fail, plain, own, OPERATORS, LIST_OPERATORS, lookup, compileCondition, buildTrigger }
