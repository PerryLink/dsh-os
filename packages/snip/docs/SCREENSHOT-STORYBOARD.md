# Snip (`dsh-snip`) — Screenshot Storyboard

1. **Clipboard Search (`snip_search`)**: `os.result/v1` results showing `clipboard://<id>` handles, snippets, and `tainted: true` badges.
2. **Secret Redaction**: Copying an API token automatically stored as `[redacted:<reason>]` when `excludeSecrets: true`.
3. **Taint Token Flow (`snip_get`)**: Reading full content returns a process-local `taintToken` valid for `taintTtlMs` (15 min) and verifiable via `verifyTaintToken`.
4. **Opt-In Capture Controls**: `snip_capture`, `snip_watch_start`, and `snip_watch_stop` status with `capture.enabled` toggle.
