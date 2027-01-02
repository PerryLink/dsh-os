# dsh-act — Typed Action Bus & Undoable File Actions for DSH

`dsh-act` provides a typed action registry and agent-facing action bus (`ctx.act`) for DeepSeek Harness with `echo`/`now`/`list` and `fs.read`/`fs.write`/`fs.list`/`fs.undo` behind one allowlisted path containment, Allow grant check, tainted-write dual gate, zero-write preview, and atomic undo pipeline.

## Key Highlights

- **Single Action Bus**: Register typed `ActionDescriptor`s once for humans, agents, and UIs.
- **Fail-Closed Grants**: `write` and `danger` actions require `ctx.allow` grants, with a second `:tainted` grant on tainted calls.
- **Preview & Atomic Undo**: Preview line diffs without touching disk and roll back writes with single-use 5-minute `undoToken`s.
- **Zero Runtime Dependencies**: Plain ESM for Node.js 22+; independent open-source package not affiliated with DeepSeek.
