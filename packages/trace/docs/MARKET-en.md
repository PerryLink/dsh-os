# Trace (`dsh-record`) — Market Copy

## One-Line Pitch
Auditable in-memory long-term memory governance for DeepSeek Harness with provenance, confidence conflict protection, text-free tombstones, and `dsh://` ref verification.

## Highlights
- **Governed Memory Ledger**: Implements `dsh-memory-protocol/v1` (`trace/1`) with provenance, `ttlMs` expiry, confidence guards (`trace_confidence_too_low` / `force: true`), and `sensitivity: 'secret'` redaction (`[redacted]`).
- **Irreversible Forget Tombstones**: `trace_forget` strips text completely and keeps a text-free tombstone so forgotten facts do not resurface.
- **Memento & Seek Bridges**: Read-only `dsh-memento` import/export (`trace-export-v1`) plus optional `dsh://` reference verification via `ctx.evidence.resolve` (`verifyRefs`, `refVerifyMode`, `verifyTimeoutMs`).

## Ideal Use Cases
- Auditing where agent memories came from and preventing low-confidence overwrites
- Verifying `dsh://` citations attached to long-term memory entries

## Version & Compatibility
- Current repo version: `0.3.2` (registered npm version: `0.3.1`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
