# dsh-allow — Revocable Capability Grants & Audit Permission Center for DSH

`dsh-allow` provides a two-step human approval protocol and revocable capability grant center (`ctx.allow`) for DeepSeek Harness: models open pending requests, humans decide, and approvals atomically mint use-budgeted grants with optional `fsync` JSON persistence and audit retention.

## Key Highlights

- **Two-Step Approval Protocol**: Default model tools (`allow_check`, `allow_request`, `allow_wait`, `allow_requests`) cannot self-approve.
- **One-Shot Replay Protection**: Default 1-use grant budget consumed atomically on check.
- **Atomic Persistence & Audit**: Optional mode-`0600` temp-file + `fsync` + `rename` ledger and tiered audit log.
- **Zero Runtime Dependencies**: Plain ESM for Node.js 22+; independent open-source package not affiliated with DeepSeek.
