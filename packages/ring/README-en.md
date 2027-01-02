# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Approval SLA, acknowledgement, escalation, and immutable audit receipts for DeepSeek Harness with opt-in, Allow-Grant-gated webhook/ntfy delivery (current repo version: `0.4.2`; registered npm version: `0.4.1`; unpublished repo versions are not npm latest).

**Ring is an approval SLA ledger — not a notification app, and not a remote approval path.** Default is completely offline: no channel is enabled, no URL is configured, no socket is opened, and every step writes an immutable local receipt. `ack` is not approval, `ring_notify` only alerts, and final decisions still come from the Web/host approval seam.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-ring
```

Zero runtime dependencies, pure ESM, Node.js 22.19+ (or 24.9+).

## Host service `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. Host-side egress Grant (Ring never issues Grants itself)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Explicit channel opt-in (configuration performs no network I/O)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

Provides `raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get`, and `receipts`.

## Notification channels & Grant-gated egress

- **Offline by default**: channel registry starts empty; enable explicitly via plugin config `channels` or `configureChannels({ webhook?, ntfy?, console? })`. `webhook` supports HMAC `X-Ring-Signature: sha256=<hex>` and 5 s timeout; `ntfy` defaults to `https://ntfy.sh`; `console` writes locally to stdout. Payloads omit reason text, tool args, paths, secrets, and approval callbacks.
- **Grant-gated egress**: checks `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })` before sending. `requireGrant` defaults to `true` (`false` is for tests/migrations only). Automatic `tick()` uses plugin config `subject` and writes a `blocked` receipt when unauthorized; `notify()` / `ring_notify` rejects missing `subject` with `E_INVALID_ARGUMENT` and missing Grant with `E_DENIED` (`subcode: 'grant_required'`) without writing a receipt.

## SLA states & immutable receipts

- **Default schedule**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, expiring after 60 minutes (`expired`). Acked cases stop escalating; expired cases reopen only via explicit `escalate(id, { to })` (decisions marked `late`); each `tick` emits at most one highest due catch-up escalation.
- **Immutable receipts**: `kind` is `delivery`, `blocked`, `escalation`, `ack`, `decision`, or `expiry` with stable `dedupeKey` (`<caseId>:t<level>:<channel>`), stored frozen and returned as defensive copies.

## Agent tools

| Tool | Arguments |
| --- | --- |
| `ring_raise` | `source`, optional `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, optional `to` |
| `ring_list` | optional `status` |
| `ring_receipts` | `id` |
| `ring_channels` | none |
| `ring_notify` | `id`, optional `channel` (subject forwarded strictly from `exec.subject`) |
| `ring_tick` | optional `at` (epoch ms) |

There is deliberately no model-facing `ring_resolve`; only the human/host approval seam records final decisions.

## Errors

| Code | Meaning |
| --- | --- |
| `E_STATE` | Illegal state transition (e.g. acking/resolving a closed or expired case) |
| `E_NOT_FOUND` | Unknown case `id` |
| `E_INPUT` | Invalid argument, risk, status, timestamp, target, or channel config |
| `E_INVALID_ARGUMENT` | `notify()` / `ring_notify` called without `subject` while `requireGrant` is on |
| `E_DENIED` | Missing active `ring:notify` Grant (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | Invalid `ttlMs` or invalid/duplicate escalation chain |
| `E_UNAVAILABLE` | Channel not configured, delivery failed, or timed out |

## Scope

- No persistence, no telemetry, no inbound web server, no remote approval, and no automatic network access; egress timeouts default to 5 s and failures never become approval decisions.

## Tests & License

```sh
cd packages/ring
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
