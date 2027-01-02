# Stage (`dsh-stage`) — Market Copy

## One-Line Pitch
A display and window topology protocol for DeepSeek Harness with `0..1` zone layouts, undoable intent, and privacy-preserving opt-in native adapters.

## Highlights
- **Resolution-Independent Zones**: Define named layouts in `0..1` coordinates over `workArea`, guarded by `topologyHash` (`stale_topology`) and reversible via `stage_undo`.
- **Opt-In Native Adapters**: Defaults to deterministic `mock`; optionally enables `macos` (JXA/AX, no Screen Recording) or `windows` (PowerShell P/Invoke PMv2 DPI + DWM visible frame).
- **Strict Window Safety**: Requires explicit observed window ids (no `all`/`*`), never reads window titles, runs fixed scripts with `shell: false`, and enforces read-before-write (`expect`).

## Ideal Use Cases
- Reproducible multi-monitor window layouts with instant undo
- Controlled desktop arrangement without exposing window title content to agents

## Version & Compatibility
- Current repo version: `0.2.2` (registered npm version: `0.2.1`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
