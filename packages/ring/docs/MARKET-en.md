# dsh-ring — Approval SLA, Escalation & Immutable Audit Receipts for DSH

`dsh-ring` (product name Ring) provides an approval SLA state machine (`t0`–`t3` schedule and 60-minute expiry), immutable audit receipts, and opt-in, Allow-Grant-gated (`ring:notify`) webhook/ntfy/console delivery (`ctx.ring`) for DeepSeek Harness — offline by default with no remote approval path.

## Highlights

- **Offline by default & Grant-gated**: no channels enabled until configured; egress strictly requires an active `ring:notify` Grant (`blocked` receipt on tick, `E_DENIED` on notify).
- **Deterministic SLA machine**: supports `raise`, `tick`, `ack`, `escalate`, and `resolve` with at most one catch-up escalation per tick.
- **Immutable audit trail**: frozen append-only `delivery`, `blocked`, `escalation`, `ack`, `decision`, and `expiry` receipts with stable `dedupeKey`.
- **Zero runtime dependencies**: pure ESM for Node.js 22.19+, not affiliated with DeepSeek.
