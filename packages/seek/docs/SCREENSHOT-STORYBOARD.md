# Seek (`dsh-seek`) — Screenshot Storyboard

1. **Cross-Source Search Envelope**: `seek_search` returning an `os.result/v1` page combining hits from `locator`, `memento`, and `trace`, each labeled with `dsh://<source>/<id>`, `tainted: true`, and `taintSource`.
2. **Reference Resolution (`seek_resolve`)**: Resolving a `dsh://trace/...` or `dsh://locator/...` reference into its full content with bounded `timeoutMs`.
3. **Partial Failure Resilience**: One provider timing out while remaining providers still return results and the fault is surfaced cleanly in `errors`.
4. **Provider Discovery (`seek_providers`)**: Listing active providers after `seek_register_defaults`.
