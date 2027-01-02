# dsh-scene — Read-Only Context Provider Protocol for DSH

`dsh-scene` (Context) provides a read-only context provider registry and parallel snapshot contract (`ctx.context`) for DeepSeek Harness, merging `app`/`window`/`selection`/`clipboard`/`files` subsets by provider name with per-provider failure isolation and zero OS clipboard access.

## Key Highlights

- **Parallel Snapshots & Isolation**: Providers run concurrently; single-provider errors are isolated in `errors`.
- **Zero OS Access Surface**: Contract-only design with a synthetic `demo` provider and no OS clipboard reads.
- **Agent Tools Included**: Exposes `context_snapshot`, `context_providers`, and `context_register_demo`.
- **Zero Runtime Dependencies**: Plain ESM for Node.js 22.19+; independent open-source package not affiliated with DeepSeek.
