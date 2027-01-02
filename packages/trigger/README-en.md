# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> In-memory event-to-action trigger fabric with deduplication, condition DSL, cooldowns, and `agent` / `fs` / `webhook` sources for DeepSeek Harness (current repo version: `0.4.2`; registered npm version: `0.4.1`; unpublished repo versions are not npm latest).

**Trigger routes events to actions through `ctx.triggers` and seven `trigger_*` tools, offering at-least-once delivery with dedupe, per-trigger `cooldownMs`, 2 KiB-bounded redacted payload projections, and source taint propagation.**

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.triggers` & execution semantics

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- In-memory only; provides at-least-once delivery with deduplication, a condition DSL, and per-trigger `cooldownMs`.
- `runs()` stores a 2 KiB-bounded redacted `payload` projection alongside a display `path`.

## Built-in event sources

- **`agent`**: subscribes to `session/event`, `agent/error`, and `agent/status`.
- **`fs`**: non-recursive snapshot diff over `ctx.fs.watch` with `debounceMs: 300`.
- **`webhook`**: mounts `POST /os-trigger/<token>` on `ctx.webServer`, loopback-only unless `allowNonLoopback: true`, bounded by `maxBodyBytes: 262144` and `replayWindowMs: 300000`, with optional `secretEnv` HMAC header `x-dsh-trigger-signature-256`.

## Agent tools

| Tool | Purpose |
| --- | --- |
| `trigger_register` | Register a trigger with event matcher, condition DSL, and `cooldownMs` |
| `trigger_list` | List registered triggers |
| `trigger_fire` | Manually fire an event (untainted) |
| `trigger_runs` | Inspect recent trigger runs and 2 KiB redacted payload projections |
| `trigger_sources` | List `agent` / `fs` / `webhook` event source statuses |
| `trigger_source_start` | Start an event source |
| `trigger_source_stop` | Stop an event source |

## Security & taint propagation

- Source-driven runs carry `tainted: true` and `taintSource` on both the run row and stored payload projection; only manual `trigger_fire` runs are untainted.
- `webhook` defaults to loopback-only access and guards ingress with HMAC verification and `replayWindowMs` replay protection.

## Tests & License

```sh
cd packages/trigger
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
