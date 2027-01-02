# Trigger (`dsh-trigger`) — Market Copy

## One-Line Pitch
An in-memory event-to-action trigger fabric for DeepSeek Harness with `agent`, `fs`, and `webhook` sources, deduplicated cooldowns, and source taint propagation.

## Highlights
- **Controlled Event Routing**: `ctx.triggers` and seven `trigger_*` tools provide at-least-once delivery with dedupe, a condition DSL, per-trigger `cooldownMs`, and 2 KiB redacted payload projections.
- **Three Built-In Sources**: Supports `agent` (`session/event`, `agent/error`, `agent/status`), `fs` (`ctx.fs.watch` non-recursive diff, `debounceMs: 300`), and loopback-first `webhook` (`POST /os-trigger/<token>`, `maxBodyBytes: 262144`, `replayWindowMs: 300000`, HMAC `x-dsh-trigger-signature-256`).
- **Taint Propagation**: Source-driven runs and payload projections carry `tainted: true` and `taintSource`, while manual `trigger_fire` remains untainted.

## Ideal Use Cases
- Reacting to file changes, agent errors, or verified webhooks with bounded cooldowns
- Keeping audit logs compact while propagating untrusted source taint downstream

## Version & Compatibility
- Current repo version: `0.4.1` (registered npm version: `0.4.0`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
