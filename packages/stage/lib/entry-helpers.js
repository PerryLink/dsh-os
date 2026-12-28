// Helper block moved out of the runtime entry to keep index.js within the 450-line conformance cap.
import { createHash } from 'node:crypto'

const MAX_ZONES = 20
const MAX_HISTORY = 200
const DEFAULT_HISTORY = 20
const EPSILON = 1e-9
const RECT_KEYS = ['x', 'y', 'w', 'h']

const fail = (code, message) => Object.assign(new Error(message), { code })
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const clone = value => structuredClone(value)
const round = value => Math.round(value * 1e6) / 1e6
const now = () => new Date().toISOString()

function text(value, code, label) {
  if (typeof value !== 'string' || value.trim() === '') throw fail(code, `${label} must be a non-empty string`)
  if (value.includes('\0')) throw fail(code, `${label} must not contain NUL`)
  return value
}

function rectOf(value, label) {
  if (!isObject(value)) throw fail('invalid_bounds', `${label} must be an object`)
  const { x, y, w, h } = value
  if (![x, y, w, h].every(number => typeof number === 'number' && Number.isFinite(number))) {
    throw fail('invalid_bounds', `${label}.x, .y, .w and .h must be finite numbers`)
  }
  if (w <= 0 || h <= 0) throw fail('invalid_bounds', `${label}.w and .h must be positive`)
  return { x, y, w, h }
}

function arrayOf(value, label) {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw fail('invalid_topology', `${label} must be an array`)
  return value
}

function unique(seen, id, code, label) {
  if (seen.has(id)) throw fail(code, `${label} "${id}" is repeated`)
  seen.add(id)
}

function normalizeDisplay(value, index) {
  if (!isObject(value)) throw fail('invalid_display', `displays[${index}] must be an object`)
  const id = text(value.id, 'invalid_display', `displays[${index}].id`)
  const bounds = rectOf(value.bounds, `displays[${index}].bounds`)
  const workArea = value.workArea === undefined ? bounds : rectOf(value.workArea, `displays[${index}].workArea`)
  if (typeof value.dpi !== 'number' || !Number.isFinite(value.dpi) || value.dpi <= 0) {
    throw fail('invalid_display', `displays[${index}].dpi must be a positive finite number`)
  }
  return { id, bounds, workArea, dpi: value.dpi }
}

function normalizeWindow(value, index, displayIds) {
  if (!isObject(value)) throw fail('invalid_window', `windows[${index}] must be an object`)
  const id = text(value.id, 'invalid_window', `windows[${index}].id`)
  const displayId = text(value.displayId, 'invalid_window', `windows[${index}].displayId`)
  if (!displayIds.has(displayId)) throw fail('unknown_display', `windows[${index}].displayId "${displayId}" is not in displays`)
  const bounds = rectOf(value.bounds, `windows[${index}].bounds`)
  const focused = value.focused === undefined ? false : value.focused
  if (typeof focused !== 'boolean') throw fail('invalid_window', `windows[${index}].focused must be a boolean`)
  return { id, displayId, bounds, focused }
}

function normalizeSpace(value, index, displayIds) {
  if (!isObject(value)) throw fail('invalid_space', `spaces[${index}] must be an object`)
  const id = text(value.id, 'invalid_space', `spaces[${index}].id`)
  const displayId = text(value.displayId, 'invalid_space', `spaces[${index}].displayId`)
  if (!displayIds.has(displayId)) throw fail('unknown_display', `spaces[${index}].displayId "${displayId}" is not in displays`)
  const spaceIndex = value.index === undefined ? 0 : value.index
  if (!Number.isInteger(spaceIndex) || spaceIndex < 0) throw fail('invalid_space', `spaces[${index}].index must be a non-negative integer`)
  const current = value.current === undefined ? false : value.current
  if (typeof current !== 'boolean') throw fail('invalid_space', `spaces[${index}].current must be a boolean`)
  return { id, displayId, index: spaceIndex, current }
}

function normalizeZones(value) {
  if (!Array.isArray(value) || value.length === 0) throw fail('invalid_zone', 'zones must be a non-empty array')
  if (value.length > MAX_ZONES) throw fail('invalid_zone', `zones must contain at most ${MAX_ZONES} entries`)
  return value.map((zone, index) => {
    if (!isObject(zone)) throw fail('invalid_zone', `zones[${index}] must be an object`)
    for (const key of RECT_KEYS) {
      const number = zone[key]
      if (typeof number !== 'number' || !Number.isFinite(number) || number < 0 || number > 1) {
        throw fail('invalid_zone', `zones[${index}].${key} must be a finite number within 0..1`)
      }
    }
    if (zone.w === 0 || zone.h === 0) throw fail('invalid_zone', `zones[${index}].w and .h must be positive`)
    if (zone.x + zone.w > 1 + EPSILON || zone.y + zone.h > 1 + EPSILON) {
      throw fail('invalid_zone', `zones[${index}] must fit inside 0..1`)
    }
    return { x: zone.x, y: zone.y, w: zone.w, h: zone.h }
  })
}

const hashTopology = (displays, windows, spaces) => createHash('sha256')
  .update(JSON.stringify({ displays, windows, spaces })).digest('hex').slice(0, 16)

const placeZone = (zone, area) => ({
  x: round(area.x + zone.x * area.w), y: round(area.y + zone.y * area.h),
  w: round(zone.w * area.w), h: round(zone.h * area.h),
})

export { MAX_ZONES, MAX_HISTORY, DEFAULT_HISTORY, EPSILON, RECT_KEYS, fail, isObject, clone, round, now, text, rectOf, arrayOf, unique, normalizeDisplay, normalizeWindow, normalizeSpace, normalizeZones, hashTopology, placeZone }
