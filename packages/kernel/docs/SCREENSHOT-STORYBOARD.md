# dsh-os-kernel Screenshot Storyboard

1. **Gateway Discovery (`os_find` / `os_status`)**: Compact capability cards alongside `{ legacy, capabilities, total }` counts.
2. **Allow Permission Loop**: `os_do` returning `E_DENIED` with `nextTools: [os_request]`, followed by `os_observe` caching the one-shot Grant and `os_do` succeeding.
3. **Content-Hash Taint Gate**: Write attempt reusing text from `snip_get` blocked with `cap:act.fs.write:tainted` until dual-grant or valid `taintToken` is presented.
