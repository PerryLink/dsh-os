# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only context provider protocol for DeepSeek Harness (repository version: `0.1.1`; published registry record: `0.1.0` — unreleased repository versions are not claimed as npm latest).

`dsh-scene` (product name **Context**) ships the `ctx.context` provider registry and parallel snapshot contract: each provider supplies any subset of `app`, `window`, `selection`, `clipboard`, and `files`, and `snapshot()` merges them by provider name with per-provider failure isolation. This release ships only the protocol and a synthetic demo provider; **Context does not read the OS clipboard** (clipboard history belongs to `dsh-snip`) and does not read real active windows or selections.

> The unscoped `dsh-context` npm name belongs to another project; this module is published as `dsh-scene`.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community open-source package.

## Install

```sh
dsh plugin --profile web add dsh-scene
```

Mounted via `cordis.patch.yml` providing `ctx.context`. Requires Node.js 22.19+ (or 24.9+). Zero runtime dependencies, no build step.

## Service & Snapshot

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- Calls every selected provider's `get()` in parallel, merges results by provider name, and deep-clones payloads.
- A single failing provider never fails the snapshot; failures are recorded in `errors` as `{ provider, code, message }` (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- Duplicate registrations throw `E_CONFLICT`; requesting an unregistered provider throws `E_NOT_FOUND`.

## Provider protocol

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` and `get` are required; `get()` takes no arguments and returns any subset of the five fields (`undefined` fields are dropped). Context declares no OS capabilities and performs no OS access.

## Agent tools

| Tool | Arguments | Result |
| --- | --- | --- |
| `context_snapshot` | `providers` (optional array) | `dsh.context.snapshot/v1` snapshot object |
| `context_providers` | none | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | none | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` registers a synthetic `demo` provider (zero OS access, no clipboard data) and is idempotent on repeat calls.

## Scope

- **Included**: provider registration/unregistration, parallel snapshots, failure isolation, field validation, and the three agent tools.
- **Not included**: real active-app detection, window enumeration, text selection readers, OS clipboard access, background watchers, or network I/O.

## Test

```sh
cd packages/context
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
