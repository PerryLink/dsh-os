# Seek (`dsh-seek`) — Market Copy

## One-Line Pitch
Cross-source evidence search for DeepSeek Harness that unifies files, memory, and audit traces into verifiable `dsh://<source>/<id>` references.

## Highlights
- **Unified Search & Resolution**: `ctx.evidence` and `seek_search` / `seek_resolve` return structured `os.result/v1` pages and full ref payloads.
- **Fault Isolation & Taint Tracking**: Uses `Promise.allSettled` with bounded `timeoutMs` (default `10000`) and marks every merged hit `tainted: true` with `taintSource`.
- **First-Party Auto-Detection**: Optionally wires `locator` (fail-closed `pathPrefix=<cwd>`), `memento` (`user-global` only), and `trace` (active ledger only).

## Ideal Use Cases
- Grounding agent answers with verifiable, resolvable `dsh://` citations across multiple sources
- Isolating untrusted cross-source snippets for downstream security policies

## Version & Compatibility
- Current repo version: `0.5.1` (registered npm version: `0.5.0`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
