# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only, allowlisted filesystem snapshot manifests and restore plans for DeepSeek Harness (repository version: `0.2.2`; published registry record: `0.2.1` — unreleased repository versions are not claimed as npm latest).

`dsh-timecapsule` (product name **Backup**) is a **read-only inventory and planning tool, not a backup execution engine**: it records file metadata manifests, diffs two manifests, and computes restore plans (`add`/`overwrite`/`delete` paths), **never copying, moving, deleting, or writing to any restore target**. Every root and target must sit inside `allowedRoots`, sensitive paths are excluded by default, hard caps cannot be raised by callers, and each snapshot leaves an audit record without file names.

> `dsh-backup` on npm belongs to another project; this module is published as `dsh-timecapsule`.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community open-source package.

## Install

```sh
dsh plugin --profile web add dsh-timecapsule
```

Mounted via `cordis.patch.yml` providing `ctx.backup`. Zero runtime dependencies, Node.js 22.19+ (or 24.9+), no build step.

## Host service & Configuration

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // default [process.cwd()]
  maxFiles: 10_000,               // hard cap: 10,000
  maxBytes: 100 * 1024 * 1024,    // hard cap: 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // hard cap: 10 MiB
  excludeSensitive: true,         // default sensitive exclusions
  exclude: ['**/*.tmp'],          // extra exclusions
  hash: 'sha256',                 // optional; no file content read by default
})
```

`ctx.get('backup')` exposes `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore`, and `forget`. Both the snapshot ledger and audit trail live in process memory only.

## Snapshot, Diff & Restore Plan

- `snapshot({ root, include?, exclude? })` — recursively collects metadata into a `dsh.backup.snapshot/v1` manifest (sorted by POSIX relative path, records symlinks without following them, skips special files).
- `diff(idA, idB)` — compares manifests by relative path `rel`, returning `added`, `removed`, `changed`, and field-level changes with zero writes.
- `planRestore(id, { target })` — returns a read-only `dsh.backup.plan/v1` (`execute: false`) listing absolute `add`, `overwrite`, and `delete` paths; a missing target is treated as empty and never created.
- `audit(count?)` — returns up to 200 newest-first snapshot audit records (never containing file paths or file-name lists).

## Path safety, Sensitive defaults & Limits

- `root` and `target` must be absolute paths free of `..` and NUL bytes, canonicalized via `realpath` inside `allowedRoots`; `/` and the home directory are always forbidden (`E_FORBIDDEN_ROOT`).
- Sensitive/noisy patterns excluded by default: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (cannot be disabled via agent tools).
- Hard caps: `maxFiles` 10,000 (regular files + symlinks), `maxBytes` 100 MiB, `maxFileBytes` 10 MiB; exceeding any cap fails closed with `E_LIMIT`.

## Agent tools & Error codes

| Tool | Arguments | Result |
| --- | --- | --- |
| `backup_snapshot` | `root` (required), `include?`, `exclude?` | Snapshot manifest |
| `backup_diff` | `idA`, `idB` (required) | `diff()` report |
| `backup_plan_restore` | `id`, `target` (required) | `planRestore()` report |

Error codes: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## Test

```sh
cd packages/backup
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
