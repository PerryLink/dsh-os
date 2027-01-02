# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Revocable capability grants and an audit-ready permission center for DeepSeek Harness (repository version: `0.4.2`; published registry record: `0.4.1` — unreleased repository versions are not claimed as npm latest).

`dsh-allow` provides the `ctx.allow` host seam and model tools (`request`/`wait`/`list`/`check`), in-memory by default with optional atomic JSON persistence (`fsync`). Approvals follow a two-step protocol: a model can only open a pending `Request`, only a human decides via `approve`/`deny`, and approval mints a use-budgeted `Grant` (default 1 use, consumed atomically before action execution) in the same write.

> **This is a control plane, not a sandbox. Out-of-turn authorization is carried by grants.** A grant records who approved what, for how long, and under which scope; it cannot stop same-process code from bypassing checks and does not replace DSH approval prompts or OS sandboxes.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community open-source package.

## Install

```sh
dsh plugin --profile web add dsh-allow
```

Zero runtime dependencies, no build step, Node.js 22+.

## Host seam & Service API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| Method | Result |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | Pending `Request` (`maxUses` in `1..100`; privileged fields fail with `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }` bound to `requestHash` in one atomic save; may only narrow scope/budget |
| `deny({ id, by, reason })` | `{ request }`; terminal and idempotent |
| `requests({ status?, subject? })` | `Request[]` filtered by exact `status`/`subject` |
| `wait(id, { timeoutMs?, subject? })` | Polls current `Request` (5s default, 25s cap) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | Legacy admin path issuing a `Grant` directly |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`; consumes 1 use atomically on allow |
| `revoke(id, { subject }?)` | Revokes a `Grant` (idempotent) |
| `list(filter?)` | Filtered `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | Retained audit events (up to 200 check events, 2000 total) and cumulative counters |

Scopes support `*`, prefix wildcards (`repo:*`), exact matches (`repo:src`), and arrays. Default grant TTL is 24 hours (30 days max); request TTL is 10 minutes (30 minutes max).

## Agent tools

Default surface: `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (the model cannot mint or approve grants). Admin tools (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) stay disabled unless a human-facing client explicitly sets `exposeAdminTools: true`.

- `allow_check` — checks a concrete `subject`/`capability`/`scope`, consumes 1 use, and returns `remainingUses`.
- `allow_request` — creates a pending `Request` (`maxUses` default 1, max 100).
- `allow_wait` — polls one request for its current state (5s default, 25s cap).
- `allow_requests` — lists only the given `subject`'s pending requests.

## Persistence

In-memory by default. Set `config.stateFile` to persist grants, requests, counters, and audit logs via a mode-`0600` sibling temp file + `fsync` + atomic `rename` (on-disk schema version `2`, compatible with `dsh-os approvals` CLI). Malformed or unreadable state fails closed with `E_STATE`.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## Security model

- **Fail closed**: Unknown, mismatched, expired, revoked, exhausted, or corrupt state never becomes `allowed`; failed writes roll back in-memory counters.
- **No model self-approval**: Default tools cannot approve or issue grants; `allow_request` rejects `approver`/`by`/`id`/state/hash fields.
- **Bound & atomic consumption**: `approve` verifies `requestHash` first and defaults to 1 use to prevent replay.
- **Deny priority & no secrets**: Grants cannot override DSH denies; never store secret credentials inside `evidence`.

## Test

```sh
cd packages/allow
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
