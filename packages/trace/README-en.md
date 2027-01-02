# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Auditable in-memory long-term memory governance (`dsh-memory-protocol/v1`, `trace/1`) with provenance, confidence conflict protection, secret redaction, and `dsh://` ref verification for DeepSeek Harness (current repo version: `0.3.1`; registered npm version: `0.3.0`; unpublished repo versions are not npm latest).

**Trace adds governance guardrails to long-term memory through `ctx.trace` and seven `trace_*` tools: provenance, `ttlMs` expiry, confidence-based conflict protection, text-free tombstones on forget, and optional integration with `dsh-memento` and `dsh-seek`.**

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.trace` & governance rules

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **Provenance & expiry**: implements `dsh-memory-protocol/v1` (`trace/1`) with source provenance and `ttlMs` expiration.
- **Conflict protection & redaction**: lower-confidence overwrites fail with `trace_confidence_too_low` (requiring explicit `force: true`); `sensitivity: 'secret'` redacts values to `[redacted]`; `forget` leaves text-free tombstones; exports follow `trace-export-v1`.

## Memento bridge & `dsh://` ref verification

- **Read-only `dsh-memento` bridge**: provides `importFromMemento`, `exportToMemento`, and opt-in `registerAdapter()`.
- **Evidence ref verification**: when `dsh-seek` is mounted, verifies attached `dsh://` references through `ctx.evidence.resolve`, controlled by `verifyRefs`, `refVerifyMode`, and `verifyTimeoutMs` (default `10000`).

## Agent tools

| Tool | Purpose |
| --- | --- |
| `trace_remember` | Store or update a memory entry with provenance, confidence, and sensitivity |
| `trace_search` | Search active memory entries |
| `trace_forget` | Forget an entry while leaving a text-free tombstone |
| `trace_list` | List current memory entries and governance state |
| `trace_import_memento` | Import records from `dsh-memento` |
| `trace_export_memento` | Export governed memory in `trace-export-v1` / Memento format |
| `trace_adapter_status` | Inspect Memento adapter and ref-verification status |

## Security & limitations

- In-memory ledger only; `sensitivity: 'secret'` entries are redacted to `[redacted]` on read and export paths.
- `forget` strips text completely and retains an irreversible tombstone so forgotten entries do not resurface.

## Tests & License

```sh
cd packages/trace
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
