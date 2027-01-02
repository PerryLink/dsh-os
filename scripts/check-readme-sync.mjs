import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')

const STANDARD_READMES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'

const TARGETS = [
  { dir: '.', isRoot: true, configKeys: [] },
  { dir: 'packages/act', isRoot: false, configKeys: ['workdir', 'maxReadBytes', 'maxWriteBytes'] },
  { dir: 'packages/allow', isRoot: false, configKeys: ['stateFile', 'exposeAdminTools'] },
  { dir: 'packages/backup', isRoot: false, configKeys: ['allowedRoots', 'maxFiles', 'maxBytes', 'maxFileBytes', 'excludeSensitive'] },
  { dir: 'packages/check', isRoot: false, configKeys: ['dshBin', 'profile', 'timeoutMs', 'maxRunsPerHour', 'maxCostUsd', 'allowedDshBins'] },
  { dir: 'packages/context', isRoot: false, configKeys: ['providers'] },
  { dir: 'packages/cost', isRoot: false, configKeys: ['stateFile'] },
  { dir: 'packages/help', isRoot: false, configKeys: ['DSH_VERSION'] },
  { dir: 'packages/kernel', isRoot: false, configKeys: ['stateFile', 'gatewayOnly', 'legacyTools'] },
  { dir: 'packages/kit', isRoot: false, configKeys: [] },
  { dir: 'packages/nest', isRoot: false, configKeys: ['stateFile'] },
  { dir: 'packages/notify', isRoot: false, configKeys: ['dedupeWindowMs', 'now'] },
  { dir: 'packages/ring', isRoot: false, configKeys: ['subject', 'requireGrant', 'channels'] },
  { dir: 'packages/root', isRoot: false, configKeys: ['stateFile'] },
  { dir: 'packages/seek', isRoot: false, configKeys: ['timeoutMs'] },
  { dir: 'packages/shell', isRoot: false, configKeys: [] },
  { dir: 'packages/snip', isRoot: false, configKeys: ['excludeSecrets', 'ttlMs', 'maxEntries', 'maxBytes', 'stateFile', 'taintTtlMs'] },
  { dir: 'packages/stage', isRoot: false, configKeys: ['adapter'] },
  { dir: 'packages/trace', isRoot: false, configKeys: ['verifyRefs', 'refVerifyMode', 'verifyTimeoutMs'] },
  { dir: 'packages/trigger', isRoot: false, configKeys: ['debounceMs', 'maxBodyBytes', 'replayWindowMs', 'cooldownMs'] },
]

function countH2(text) {
  let inFence = false
  let count = 0
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd()
    if (/^```/.test(line.trimStart())) {
      inFence = !inFence
      continue
    }
    if (!inFence && /^##\s+/.test(line)) count += 1
  }
  return count
}

function extractInstallCommands(text) {
  const cmds = new Set()
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (/^(dsh plugin --profile web add\s+\S+|npm install --save-dev\s+\S+)$/.test(line)) {
      cmds.add(line)
    }
  }
  return [...cmds].sort()
}

const errors = []

// Root legacy README-zh.md must remain preserved on disk
const rootLegacyZh = path.join(repoRoot, 'README-zh.md')
if (!existsSync(rootLegacyZh)) {
  errors.push('Root legacy README-zh.md must be preserved on disk')
}

let checkedReadmes = 0

for (const target of TARGETS) {
  const baseDir = path.join(repoRoot, target.dir)
  const label = target.dir === '.' ? 'root' : target.dir

  // Check market docs
  for (const relDoc of ['docs/MARKET-zh.md', 'docs/MARKET-en.md', 'docs/SCREENSHOT-STORYBOARD.md']) {
    if (!existsSync(path.join(baseDir, relDoc))) {
      errors.push(`[${label}] missing ${relDoc}`)
    }
  }

  // Check subpackage locale & package.json#files
  if (!target.isRoot) {
    for (const relLoc of ['locale/zh.json', 'locale/en.json']) {
      if (!existsSync(path.join(baseDir, relLoc))) {
        errors.push(`[${label}] missing ${relLoc}`)
      }
    }
    const pkgPath = path.join(baseDir, 'package.json')
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    const files = Array.isArray(pkg.files) ? pkg.files : []
    if (files.includes('README-zh.md')) {
      errors.push(`[${label}] package.json#files must NOT include legacy README-zh.md`)
    }
    for (const reqEntry of [...STANDARD_READMES, 'docs', 'locale']) {
      if (!files.includes(reqEntry)) {
        errors.push(`[${label}] package.json#files missing "${reqEntry}"`)
      }
    }
  }

  const baseReadmePath = path.join(baseDir, 'README.md')
  if (!existsSync(baseReadmePath)) {
    errors.push(`[${label}] missing README.md`)
    continue
  }
  const baseText = readFileSync(baseReadmePath, 'utf8')
  const expectedH2 = countH2(baseText)
  const expectedInstallCmds = extractInstallCommands(baseText)

  for (const file of STANDARD_READMES) {
    const filePath = path.join(baseDir, file)
    if (!existsSync(filePath)) {
      errors.push(`[${label}] missing ${file}`)
      continue
    }
    const text = readFileSync(filePath, 'utf8')
    if (text.trim().length === 0) {
      errors.push(`[${label}] ${file} is empty`)
      continue
    }
    checkedReadmes += 1

    if (!text.includes(CANONICAL_SWITCHER)) {
      errors.push(`[${label}] ${file} missing canonical 11-language switcher`)
    }
    if (text.includes('HTTPS_SCHEME://')) {
      errors.push(`[${label}] ${file} still contains HTTPS_SCHEME:// placeholder`)
    }

    const h2 = countH2(text)
    if (h2 !== expectedH2) {
      errors.push(`[${label}] ${file} h2 section count ${h2} !== ${expectedH2}`)
    }

    for (const cmd of expectedInstallCmds) {
      if (!text.includes(cmd)) {
        errors.push(`[${label}] ${file} missing install command: ${cmd}`)
      }
    }

    for (const key of target.configKeys) {
      if (!text.includes(key)) {
        errors.push(`[${label}] ${file} missing config key: ${key}`)
      }
    }
  }
}

if (errors.length > 0) {
  console.error('check-readme-sync: FAILED')
  for (const err of errors) {
    console.error(`  - ${err}`)
  }
  process.exit(1)
}

const subpkgCount = TARGETS.filter((t) => !t.isRoot).length
console.log(
  `check-readme-sync: PASS (${TARGETS.length} targets, ${checkedReadmes} standard READMEs, canonical 11-language switcher, section/install/config parity, root legacy README-zh.md preserved on disk, ${subpkgCount} subpackage files[] verified)`
)
