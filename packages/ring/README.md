# Ring · `dsh-ring`

> **SDK Library · 非 DSH 终端插件**（供开发者/架构师通过 npm 引用，无 \dsh.bundle\，不通过插件市场直接安装）

> **Approval SLA, not a notification app.** Raise a blocking approval, page on a
> fixed t0–t3 schedule, stop on ack, record every step as a local receipt.

**Status: 0.4.0 — delivery is Grant-gated.** Cases advance only through explicit
`tick(now)` calls, and now also through the model-facing `ring_tick` tool. By
default every step is a local receipt and **nothing leaves the process**: no
channel is enabled, no URL is configured and no network socket is opened. When a
human calls `ctx.ring.configureChannels({ webhook, ntfy, console })`, `tick()`
and `notify()` may POST through those channels — but only with an Allow Grant
for `ring:notify`. `notify()` needs the caller's `subject`; tick uses the
configured service `subject`. A missing Grant denies (`E_DENIED` /
`grant_required`) or writes a `blocked` receipt instead of sending. Every
attempted send — success or failure — writes a `delivery` receipt with a
`dedupeKey`. **v0 still does not approve remotely** — ack is not approval,
`ring_notify` only alerts, and the final decision still comes from the Web/host
approval seam.

This is the approval-paging package, not the unrelated zero-star `dsh-ring`
sound-effect plugin that may occupy the same npm name. The package is now the bare `dsh-ring`
mirror is planned.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks
of their respective owners.

## Install

```sh
dsh plugin --profile web add dsh-ring
# or
npm install dsh-ring
```

Requires Node 22.19+ (or Node 24.9+). No runtime dependencies.

## Service

The bundle provides `ctx.ring`:

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. Host side: authorize egress. Ring never issues Grants itself.
//    Plugin config for automatic tick pages: { subject: 'ring:service' }.
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Explicit channel opt-in. This call performs no network I/O.
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())                            // t0: pending -> notified
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })         // ack, not approve
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })    // final decision
const receipts = ctx.ring.receipts(kase.id)
```

| Method | Purpose |
|---|---|
| `raise({ source, risk = 'write', ttlMs?, escalationChain? })` | Create a `pending` case. `source` is free-form (`approval`, `job`, `hook`, `act`, `manual`, …). `ttlMs` defaults to 60 minutes. |
| `configureChannels({ webhook?, ntfy?, console? })` | Replace the configured channels and return `{ channels }`. Omitted entries are disabled; `{}` clears all. Configuration alone does no network I/O. |
| `channels()` | Configured provider names in registry order. Empty by default. |
| `notify(caseOrId, { channel?, subject? })` | Deliver one notification through a configured channel and resolve `{ delivery, deduped? }`. Omit `channel` to use the case's current chain label. `subject` is required while `requireGrant` is on (the default) and must hold a `ring:notify` Grant; a missing subject rejects with `E_INVALID_ARGUMENT`, a missing Grant with `E_DENIED` before anything is sent or recorded. Success **and** failure append a `delivery` receipt; a repeated successful case+channel+level returns `deduped: true` without sending or writing another receipt, while a failure rejects with `E_UNAVAILABLE` after its receipt is recorded. |
| `tick(now?)` | Async. Advance every open case to `now`; returns a Promise of `{ now, receipts, cases, deliveries }`. Automatic delivery uses the plugin-level `subject` config and the same `ring:notify` Grant; without one it writes a `blocked` receipt and skips the send. At most one catch-up escalation per case per call. Configured channels are called best-effort and share the notify dedupe set. |
| `ack(id, { by })` | Claim the case (`acked`), stop escalation, keep a receipt. |
| `escalate(id, { to? })` | Move to `escalated` at a chain level (`1`, `"t2"`) or record a free-form target label. Omit `to` to advance one level. |
| `resolve(id, { decision })` | Record the human outcome (`resolved`). An expired case must be re-paged first; a decision recorded after expiry is marked `late`. |
| `list({ status? })` | Case snapshots, optionally filtered by one status or an array of statuses. |
| `receipts(id)` | All receipts for a case, in insertion order. |

`raise`, `ack`, `escalate` and `resolve` return a defensive copy of the case;
`get(id)` is also available for a single snapshot.

## Notification channels

**Default: offline.** The channel registry starts empty. `tick()` then writes
the same local receipts as 0.1.x and performs no fetch. There is no implicit
discovery of environment variables, no default ntfy topic and no default
webhook. Passing `channels` in the plugin config is also explicit and has the
same semantics as calling `configureChannels()`.

| Provider | Transport and limits |
|---|---|
| `webhook` | `POST` one JSON document to `url` with `AbortSignal.timeout(5000)` (override with `timeoutMs`). With `secret`, signs the exact request body and sends `X-Ring-Signature: sha256=<hex>`. A non-2xx response, timeout or network failure rejects with `E_UNAVAILABLE`. The URL may carry a token; it is never put into the payload, receipts, errors or logs, and `url` must not embed a username/password. |
| `ntfy` | `POST <baseUrl>/<topic>` (default `baseUrl` `https://ntfy.sh`) with ntfy's `Priority`, `Title` and optional `Actions` headers. A topic is a bearer secret: it must be 1–64 URL-safe characters and must not contain credential syntax or a password. `baseUrl` must not embed a username/password. Default off. |
| `console` | Append one `[dsh-ring] …` line to `process.stdout`. Local only, for tests and self-hosted setups; inject `write` to capture lines. Default off. |

```js
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: 'shared-secret' },
  ntfy: { topic: 'ring-alerts', priority: 'high', actions: 'view, Open, https://example.com/inbox' },
  console: true,
})
```

Escalation labels map to providers: `local` → `console`, `webhook` → `webhook`,
`voice` → `ntfy`. A tick step whose provider is not configured is receipt-only;
it does not fall back to an unrelated channel. `tick().deliveries` contains one
safe record per attempted send (`{ caseId, channel, ok, error?, status?, at,
dedupeKey }`) and a failed send never rolls back the case state. `notify()` is
the explicit operator/model path; it records a `delivery` receipt and throws
`E_UNAVAILABLE` on failure.

No channel is a remote approval path: payloads contain the case id, source,
risk, state, level and a short generated body. They carry no reason text, tool
arguments, paths, diffs, webhook URL or signing secret, and no channel accepts
an `allow` or `deny` response.

## Grant-gated egress

An egress attempt asks Allow before it reaches a channel:

```js
ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })
```

Only an active Grant for `ring:notify` whose scope covers `*` allows a send.
Channels define **where** a page may go; Grants decide **whether** it may go.
Configuring a channel is not an authorization, and Ring never issues a Grant
itself (the `allow_issue` tool is host/admin-only).

| Path | Subject | Without a Grant |
|---|---|---|
| `notify()` / `ring_notify` | `options.subject` (the tool forwards `exec.subject`) | Rejects `E_DENIED`, `subcode: 'grant_required'`, `nextTools: [{ tool: 'allow_request', args: { subject, capability: 'ring:notify' } }]`. Nothing is sent and **no receipt is written**, because the page never executed. |
| `tick()` / `ring_tick` | plugin config `subject` | The SLA still advances, but tick appends a `blocked` receipt (`reason: 'grant_required'`, `delivered: false`) instead of calling the channel. |

`ring_notify` has no subject argument on purpose: the model cannot assert an
identity. The tool only forwards `exec.subject`, and a missing or blank subject
fails closed with `E_INVALID_ARGUMENT` — there is no `anonymous` fallback. The
tick path has the same rule: with no configured `subject` it records `blocked`
and never asks Allow with an invented identity. A missing Allow service, a
non-matching scope, a revoked/exhausted Grant or a throwing `check()` all fail
closed.

`requireGrant` defaults to `true`. Passing `requireGrant: false` in the plugin
config restores the pre-0.4 un-gated behavior and exists only for tests and
staged migrations; do not use it in production.

```js
// Plugin config (host-controlled): the principal used by automatic tick pages.
apply(ctx, { subject: 'ring:service', requireGrant: true })

// Host-side Grant bootstrap (trusted code, not a model tool).
ctx.allow.issue({ subject: 'agent:planner', capability: 'ring:notify', scope: '*' })
```

## SLA and states

Default chain: **t0 = 0 s (local), t1 = 3 min (local), t2 = 10 min (webhook),
t3 = 30 min (voice)**. A case expires after 60 minutes. The chain is a full
replacement when passed to `raise`; entries may be numbers (`afterMs`) or
`{ level?, afterMs, channel? }`.

```
pending --t0--> notified --ack--> acked --decision--> resolved
   |               |                |
   +--t1..t3------> escalated ------+ (ack stops further escalation)
any open state --expiresAt--> expired --escalate(to)--> escalated --decision--> resolved
```

- `expired` and `resolved` are not touched by later ticks.
- Acking, escalating or resolving a closed case throws `E_STATE`.
- Expired is terminal for direct decisions: `ack()` and `resolve()` on an
  expired case throw `E_STATE`. The only in-place way to reopen it is an
  explicit late page — `escalate(id, { to })` — after which a decision is
  accepted (and marked `late`); otherwise raise a new case. `tick` never
  revives an expired case.
- An acked case is never escalated automatically. A late page is never
  repeated by `tick`; later ticks leave that page open for a decision.
- Every tick records at most one escalation receipt — the highest due level —
  so jumping straight to t3 emits t0 plus one t3 catch-up instead of a burst.
- Tick delivery is best-effort: a slow or failing channel does not mutate the
  SLA state, and one failed case does not stop other cases in the same tick.

## Receipts

```js
{ id, caseId, kind, at, channel?, by?, to?, source?, ok?, error?, dedupeKey?, status? }
```

`kind` is one of `delivery`, `blocked`, `escalation` (t1–t3), `ack`,
`decision` or `expiry`. `source` separates the notify path from the SLA state
machine:

| `kind` / `source` | Written by | Fields |
|---|---|---|
| `delivery` / `notify` | `notify()` / `ring_notify`, **success or failure** | `caseId`, `channel` (provider name), `ok`, `error`, `at`, `dedupeKey`, and `status` when the provider reports one |
| `delivery` / `tick` | `tick()` / `ring_tick` t0 state step | `channel` (SLA label), `to`, `delivered`, plus `ok`/`error`/`dedupeKey` when a send was attempted |
| `blocked` / `tick` | `tick()` when the `ring:notify` Grant is missing | `channel` (SLA label), `to`, `reason: 'grant_required'`, `delivered: false` — no send happened |
| `escalation` / `tick` | `tick()` / `ring_escalate` | `channel` (SLA label), `to`; a manual escalate has no `source` |

`channel` is the recorded SLA label on tick/escalation receipts and the
provider name on notify receipts; `by` is the acknowledging principal; `to` is
the SLA level or explicit escalation target. `dedupeKey` is
`<caseId>:t<level>:<channel>` and is stable across repeated attempts at one
level/channel. Receipts record what happened, including an HTTP failure; the
send result itself is also returned by `notify().delivery` and
`tick().deliveries`.

Receipts are immutable, append-only evidence: stored entries are frozen and
never rewritten, and every read (and every `tick()` result) returns defensive
copies, so mutating a returned receipt cannot change the ledger.

## Agent tools

| Tool | Arguments |
|---|---|
| `ring_raise` | `source`, optional `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, optional `to` |
| `ring_list` | optional `status` |
| `ring_receipts` | `id` |
| `ring_channels` | — |
| `ring_notify` | `id`, optional `channel` (the calling `exec.subject` is sent to Allow; it is not a tool argument) |
| `ring_tick` | optional `at` (epoch ms; default: service clock) |

Tools are plain `ToolDefinition` objects and return `{ case }`, `{ cases }`,
`{ receipts }`, `{ channels }`, `{ delivery }` or the tick result
`{ now, receipts, cases, deliveries }`. `ring_notify` writes a receipt for
success and failure; `ring_tick` lets an agent advance the SLA itself, but
neither can approve, deny or ack. `ring_notify` can only reach channels that a
human already configured **and** only with a `ring:notify` Grant for the
calling subject. There is deliberately no model-facing `ring_resolve`: the
model can raise, list, page and acknowledge, but only the human/approval seam
records the decision.

## Errors

| Code | Meaning |
|---|---|
| `E_STATE` | Illegal state transition (e.g. acking a resolved case, auto-escalating an expired one) |
| `E_NOT_FOUND` | Unknown case id |
| `E_INPUT` | Invalid argument, risk, status, timestamp, escalation target or channel configuration |
| `E_INVALID_ARGUMENT` | `notify()` / `ring_notify` was called without a `subject` while `requireGrant` is on |
| `E_DENIED` | No active `ring:notify` Grant for the subject. Carries `subcode: 'grant_required'` and `nextTools` pointing at `allow_request`; nothing was sent or recorded |
| `E_TTL` | Invalid `ttlMs` |
| `E_CHAIN` | Invalid or duplicate escalation chain |
| `E_UNAVAILABLE` | The requested channel is not configured, or its delivery failed/timed out |

## Scope

0.4.0 gates every egress path — explicit `notify()` and automatic `tick()`
delivery — behind the Allow `ring:notify` Grant, with `requireGrant: true` by
default and a `blocked` receipt when a tick has no Grant. 0.3.0 added delivery
receipts, per-case/channel dedupe and the `ring_tick` tool. 0.2.0 added opt-in
webhook, ntfy and console delivery. It remains an SLA ledger: no persistence,
no telemetry, no inbound web server, no remote approval and no automatic
network access. The `net` capability is declared in the manifest but is inert
until `configureChannels()` receives a channel **and** a Grant allows the send.
Handler failures are bounded (default 5 s) and never become an approval
decision.

## License

MIT.

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
