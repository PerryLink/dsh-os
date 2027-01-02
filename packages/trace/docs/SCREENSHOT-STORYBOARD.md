# Trace (`dsh-record`) — Screenshot Storyboard

1. **Governed Memory Entry (`trace_remember`)**: Recording a fact with provenance, `ttlMs`, confidence score, and attached `dsh://` evidence ref.
2. **Confidence Conflict Guard**: Lower-confidence overwrite blocked with `trace_confidence_too_low` unless `force: true` is passed.
3. **Secret Redaction & Tombstone (`trace_forget`)**: `sensitivity: 'secret'` masked as `[redacted]`, and forgotten entries reduced to text-free tombstones.
4. **Memento & Seek Bridge (`trace_adapter_status`)**: Showing `dsh-memento` import/export readiness and `dsh-seek` `verifyRefs` status.
