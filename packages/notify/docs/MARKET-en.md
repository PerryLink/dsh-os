# dsh-buzz — Channel Registry & Local Delivery Ledger for DSH

`dsh-buzz` (product name Notify) provides a notification channel registry, routing, global `dedupeKey` deduplication, and an immutable local delivery ledger (`ctx.notify`) for DeepSeek Harness. Routing and ledger only — no real channels are bundled and nothing leaves the process.

## Highlights

- **Unified channel routing**: register adapters via `registerChannel()` and route `send()` with frozen `{ id, channel, ok, error, at }` records.
- **Global dedupe window**: supports `dedupeKey` and configurable `dedupeWindowMs` (default 5 minutes) to prevent alert storms.
- **Fault isolation**: adapter errors are captured in the ledger rather than thrown; only routing/input errors reject.
- **Zero runtime dependencies**: pure ESM for Node.js 22.19+, not affiliated with DeepSeek.
