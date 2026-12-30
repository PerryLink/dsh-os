import fs from 'node:fs'
import path from 'node:path'

const packagesDir = path.resolve(process.cwd(), 'packages')
const entries = fs.readdirSync(packagesDir)
  .filter((dir) => fs.existsSync(path.join(packagesDir, dir, 'package.json')))
  .sort()
  .map((dir) => {
    const pkg = JSON.parse(fs.readFileSync(path.join(packagesDir, dir, 'package.json'), 'utf8'))
    return { dir, name: pkg.name, version: pkg.version }
  })

const input = (process.env.INPUT_PACKAGES ?? '').trim()
const tokens = input ? input.split(',').map((s) => s.trim()).filter(Boolean) : []
let selected = []

function fail(message) {
  console.error(`release-plan: ${message}`)
  process.exit(1)
}

if (tokens.length === 0) {
  selected = entries
} else {
  for (const token of tokens) {
    const matches = entries.filter((entry) => entry.name === token || entry.dir === token)
    if (matches.length !== 1) fail(`input package not found or ambiguous: ${token}`)
    selected.push(matches[0])
  }
  selected = [...new Map(selected.map((entry) => [entry.dir, entry])).values()]
}

if (selected.length === 0) fail('no packages selected')
const matrix = selected.map(({ dir, name, version }) => ({ dir, name, version }))
const payload = `matrix=${JSON.stringify(matrix)}`
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${payload}\n`)
} else {
  console.log(JSON.stringify(matrix))
}
console.log(`release-plan: ${matrix.length} package(s): ${matrix.map((item) => item.name).join(', ')}`)
