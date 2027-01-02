# dsh-ring Screenshot Storyboard

1. **Offline SLA Lifecycle (`ring_raise` → `ring_tick` → `ring_ack`)**: Advancing a case through `t0`–`t3` with immutable local receipts and stopping escalation upon `ack`.
2. **Grant-Gated Egress**: `ring_notify` rejecting with `E_DENIED` (`grant_required`) before Allow issues `ring:notify`, and `tick()` writing a `blocked` receipt when unauthorized.
3. **Audit Receipt Trail (`ring_receipts`)**: Chronological frozen receipts with `dedupeKey` (`<caseId>:t<level>:<channel>`) and human-only `resolve()` decision record.
