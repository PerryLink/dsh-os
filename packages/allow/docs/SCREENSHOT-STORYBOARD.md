# dsh-allow Screenshot Storyboard

1. **Pending Request Creation**: Model calls `allow_request` for `act:invoke:fs.write` and receives `requestId` + `expiresAt`.
2. **Human Approval via CLI**: Operator runs `dsh-os approvals list` and `dsh-os approvals approve req_... --by alice`.
3. **Atomic Grant Consumption**: `allow_check` succeeds with `remainingUses: 0`, and a replay attempt is denied with `grant_exhausted`.
