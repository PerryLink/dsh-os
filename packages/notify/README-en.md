# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Channel registry and local delivery ledger for DeepSeek Harness notifications (current repo version: `0.1.2`; registered npm version: `0.1.1`; unpublished repo versions are not npm latest).

**Routing and ledger only — no real channel is implemented and nothing leaves the process.** `ctx.notify` manages registered channels, routes `send()`, and records every attempt (and can be wired into Ring escalations). Because `dsh-notify` on npm is taken by an unrelated package, this module publishes as `dsh-buzz` under product name **Notify**.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-buzz
```

Zero runtime dependencies, pure ESM, Node.js 22.19+ (or 24.9+).

## Host service `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // External adapters own transport; no real channels are bundled
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // newest first
ctx.notify.clear()
```

| Method | Purpose |
| --- | --- |
| `registerChannel({ name, send })` | Register an adapter and return `{ name }`; duplicate names throw `E_CONFLICT`. |
| `channels()` | Registered channel names in registration order. |
| `send({ channel, title, body?, priority?, dedupeKey? })` | Route a notification and return `{ delivery, deduped }`; `priority` is `low`/`normal`/`high`/`urgent` (default `normal`); unknown channels reject with `E_UNAVAILABLE` without writing. |
| `history(limit = 50)` | Delivery records newest first (1–1000). |
| `clear()` | Clear ledger and dedupe memory and return `{ cleared }`; registered channels stay mounted. |

Each delivery record is `{ id, channel, ok, error, at }`, stored frozen and returned as copies. **Adapter failures are recorded in the ledger rather than thrown**; only routing/input errors reject.

## Dedupe & plugin config

- **Global `dedupeKey` idempotency**: within the default 5-minute window, a key is delivered once across channels; repeats return the original `delivery` with `deduped: true` without invoking the adapter. Failed attempts also consume the key; `clear()` resets keys (process-local, not persisted).
- **Plugin config**: `dedupeWindowMs` (positive ms) and `now` (clock function for tests).

## Agent tools

| Tool | Arguments | Returns |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, optional `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | none | `{ channels }` |
| `notify_history` | optional `limit` | `{ history }` |

## Errors

| Code | Meaning |
| --- | --- |
| `E_UNAVAILABLE` | Requested channel is not registered |
| `E_CONFLICT` | Channel name is already registered |
| `E_INVALID_ARGUMENT` | Invalid config, channel, title, body, priority, key, or limit |

## Scope

- Pure router and local ledger: no network access, no persistence, no telemetry, and no bundled transport adapters. The ledger proves what was attempted locally, not remote acceptance.

## Tests & License

```sh
cd packages/notify
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
