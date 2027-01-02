# Root (`dsh-runtime-env`) — Market Copy

## One-Line Pitch
A named, inheritable, explainable environment profile ledger for DeepSeek Harness that never reads or writes `process.env`.

## Highlights
- **Named Profiles & Inheritance**: Manage `vars`, `secretRefs`, `proxy`, `pathPrepend`, and `deny` rules via `ctx.env` and five `root_*` tools.
- **Per-Key Provenance**: `resolve()` and `explain()` trace exact inheritance, overrides, and deny reasons without exposing denied values.
- **Least Privilege & Zero Injection**: Enforces `user < workspace < agent` ceilings, stores `root_set` profiles at `agent` trust, and supports atomic `0600` JSON `stateFile` persistence.

## Ideal Use Cases
- Auditing and comparing multi-environment configurations across projects
- Giving agents an explainable view of environment profiles without mutating host processes or `.env` files
- Screening accidental plaintext secrets in `vars` and guiding references to `secretRefs`

## Version & Compatibility
- Current repo version: `0.1.4` (registered npm version: `0.1.3`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
