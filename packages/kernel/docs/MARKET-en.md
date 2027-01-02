# dsh-os-kernel — Thin Capability Kernel & Safety Gateway for dsh-os

`dsh-os-kernel` is the thin capability kernel (`ctx.kernel`) for `dsh-os`, providing a descriptor protocol, registry, legacy tool bridge, six `os_*` gateway verbs, Allow permission bridge, content-hash taint gate, and optional idempotency journal without coupling to business modules.

## Highlights

- **Unified gateway verbs**: discover, authorize, observe, and invoke capabilities via `os_find`, `os_do`, `os_request`, `os_observe`, `os_help`, and `os_status`.
- **Allow bridge & taint gate**: bridges `cap:<id>` grants and applies a SHA-256 content-hash gate (`cap:act.fs.write:tainted` / `taintToken`) against exact-text prompt-injection replay.
- **Idempotency & gateway-only mode**: optional atomic `stateFile` (`0600`) journal and scoped `gatewayOnly: true` tool restriction.
- **Zero runtime dependencies**: pure ESM for Node.js 22.19+, not affiliated with DeepSeek.
