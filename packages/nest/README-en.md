# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Versioned workspace profile ledger for DeepSeek Harness: context, permission presets, environment references, and session defaults (current repo version: `0.1.1`; registered npm version: `0.1.0`; unpublished repo versions are not npm latest).

**This module is a validated, versioned profile ledger — not an active runtime applier.** It stores versioned workspace profiles, previews edits via `diff`, and resolves one-step inheritance (`global` → workspace). It does not yet discover `nest.profile.yml` or apply profiles to DSH sessions, sandboxes, or environment variables.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-nest
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// or instantiate directly with optional stateFile persistence:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // read-only merge: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // preview changes without writing
```

Provides `set`, `get`, `list`, `resolve`, `diff`, and `remove`. Without `stateFile`, all data remains in process memory.

## Profile schema & inheritance

- **Schema validation**: supports `path` (normalized absolute path or `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (reference only, never secret values), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners`, and `version` (integer ≥ 1). Relative paths, NULs, unknown fields, and negative day counts fail with stable error `code`s.
- **One-step inheritance (`resolve`)**: `GLOBAL` (`"global"`) acts as base; scalar fields are overridden by workspace, `contextFiles`/`skills`/`owners` are unioned (global first, deduplicated), and `defaults`/`lifecycle` are shallow-merged; throws `E_NOT_FOUND` if neither exists.

## Versioning, `diff` & persistence

- **Optimistic versioning**: new profiles start at `version: 1`; `set()` replaces the entire record and advances by 1; stale or invalid versions fail with `E_VERSION` leaving the stored record untouched.
- **`diff(path, patch)`**: validates and normalizes like `set()` without writing, returning `{ path, created, hasChanges, changes, current, next }`.
- **Atomic persistence**: setting `stateFile` writes plain, unencrypted JSON atomically via temp file + `rename` with mode `0600` (parent dir `0700`); malformed snapshots throw `E_STATE_INVALID`.

## Agent tools

| Tool | Arguments | Result |
| --- | --- | --- |
| `nest_set` | `path` (required), `profile` (required object) | `{ profile }` |
| `nest_get` | `path` (required) | `{ profile }` (throws `E_NOT_FOUND` if missing) |
| `nest_list` | none | `{ profiles }` |
| `nest_diff` | `path` (required), `patch` | `diff()` result |
| `nest_remove` | `path` (required) | `{ path, removed }` |

All tools accept `"global"` and operate solely on the Nest ledger without touching workspace files, grants, or environment variables.

## Scope & boundaries

- No `nest.profile.yml` discovery or file watching; no session/sandbox/permission enforcement; no Root, Allow, or Check calls; no network I/O, background timers, encryption, or multi-machine sync.

## Tests & License

```sh
cd packages/nest
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
