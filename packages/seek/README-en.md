# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Cross-source evidence search and verifiable `dsh://` reference resolution for DeepSeek Harness (current repo version: `0.5.2`; registered npm version: `0.5.1`; unpublished repo versions are not npm latest).

**Seek aggregates evidence across sources through `ctx.evidence` and four `seek_*` tools, issuing verifiable `dsh://<source>/<id>` references in an `os.result/v1` envelope.** Every merged hit is marked `tainted: true` with `taintSource`, partial results survive provider faults via `Promise.allSettled`, and optional first-party providers can be auto-detected.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- Returns a standard `os.result/v1` envelope (`limit` default `10`, max `50`, with `offset` and `timeoutMs` default `10000`).
- Runs providers concurrently via `Promise.allSettled` so partial results still return when one provider fails or times out, recording faults under `errors`.
- Every merged hit is tagged `tainted: true` and `taintSource`; references follow `dsh://<source>/<id>` (max 512 chars).

## Built-in first-party providers

Calling `seek_register_defaults` (or auto-detection) optionally wires up three first-party providers:

- **`locator`**: uses `locator_find` (content mode) and `locator_resolve` (metadata mode); enforces fail-closed `pathPrefix=<cwd>` and returns `E_UNAUTHORIZED` when `cwd` is absent.
- **`memento`**: queries `ctx.memory.query` strictly with `scope: "user-global"` and `agentKey` — never queries workspace scope.
- **`trace`**: bridges `ctx.trace.search`/`list` over the active ledger only, emitting `resolvable: true` and `tainted: true`.

## Agent tools

| Tool | Purpose |
| --- | --- |
| `seek_search` | Search registered providers and return an `os.result/v1` page |
| `seek_resolve` | Resolve one `dsh://<source>/<id>` reference to its full payload |
| `seek_providers` | List registered providers and their capabilities |
| `seek_register_defaults` | Auto-detect and register available first-party providers (`locator` / `memento` / `trace`) |

## Security & limitations

- All merged hits are marked untrusted (`tainted: true`, `taintSource`) so downstream policies can isolate them explicitly.
- `locator` enforces a fail-closed working directory prefix; `memento` never crosses into workspace memory.
- `timeoutMs` bounds each search or resolve call so slow providers cannot stall the pipeline.

## Tests & License

```sh
cd packages/seek
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
