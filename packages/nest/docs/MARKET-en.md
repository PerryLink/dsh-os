# dsh-nest — Versioned Workspace Profile Ledger for DSH

`dsh-nest` (product name Nest) provides a versioned workspace profile ledger (`ctx.nest`) for DeepSeek Harness, recording context files, permission presets, environment references, skills, and session defaults with `diff` previews and one-step `global` → workspace inheritance.

## Highlights

- **Optimistic versioning**: every `set()` replaces the record and increments `version`; stale versions fail with `E_VERSION`.
- **One-step inheritance & preview**: `resolve()` merges `global` and workspace without writing; `diff()` validates and previews field changes.
- **Optional atomic snapshot**: `stateFile` writes unencrypted JSON atomically with mode `0600` and fails with `E_STATE_INVALID` on corruption.
- **Zero runtime dependencies**: pure ESM for Node.js 22.19+, not affiliated with DeepSeek.
