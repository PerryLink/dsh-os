// Helper block moved out of the runtime entry to keep index.js within the 450-line conformance cap.

const EPSILON = 1e-9
const MAX_AUDIT_ENTRIES = 200
const fail = (code, message) => Object.assign(new Error(message), { code })
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

function tasksOf(run, label) {
  if (!isObject(run)) throw fail('invalid_run', `${label} run must be an object`)
  if (!Array.isArray(run.tasks)) throw fail('invalid_run', `${label} run must have a tasks array`)
  const ids = new Set()
  for (const task of run.tasks) {
    if (!isObject(task) || typeof task.id !== 'string' || task.id.trim() === '') {
      throw fail('invalid_run', `${label} run has a task without a non-empty string id`)
    }
    if (ids.has(task.id)) throw fail('duplicate_task', `${label} run repeats task id "${task.id}"`)
    ids.add(task.id)
  }
  return run.tasks
}

function metrics(task, label) {
  for (const key of ['trajectory', 'cost', 'approvals']) {
    if (task[key] !== undefined && !isObject(task[key])) {
      throw fail('invalid_metric', `${label}.${key} must be an object`)
    }
  }
  const { trajectory = {}, cost = {}, approvals = {} } = task
  const read = (section, key) => {
    const value = section[key]
    if (value === undefined) return 0
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw fail('invalid_metric', `${label}.${key} must be a non-negative number`)
    }
    return value
  }
  return {
    steps: read(trajectory, 'steps'), toolCalls: read(trajectory, 'toolCalls'),
    errors: read(trajectory, 'errors'), usd: read(cost, 'usd'),
    asked: read(approvals, 'asked'), rejected: read(approvals, 'rejected'),
  }
}

const grew = (before, after, ratio) =>
  after > before && (before === 0 || (after - before) / before > ratio + EPSILON)

const growth = (before, after) =>
  before === 0
    ? `from 0 to ${after}`
    : `+${Math.round(((after - before) / before) * 100)}% (${before} -> ${after})`

export { EPSILON, MAX_AUDIT_ENTRIES, fail, isObject, tasksOf, metrics, grew, growth }
