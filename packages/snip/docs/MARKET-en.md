# Snip (`dsh-snip`) — Market Copy

## One-Line Pitch
A local-first searchable clipboard ledger for DeepSeek Harness with secret redaction, opt-in OS capture, and process-local taint tokens.

## Highlights
- **Searchable Local Ledger**: Manage clipboard history via `ctx.snip` and nine `snip_*` tools using `clipboard://<id>` handles and `os.result/v1` search pages.
- **Secret Redaction & Taint Tokens**: `excludeSecrets: true` replaces secrets with `[redacted:<reason>]`; every entry is `tainted: true`, and `snip_get` mints an in-memory 256-bit `taintToken` verified via `verifyTaintToken`.
- **Opt-In Cross-Platform Capture**: Disabled by default (`capture.enabled: false`), supporting Windows WinRT/`Get-Clipboard`, macOS `pbpaste`, and Linux `wl-paste`/`xclip`.

## Ideal Use Cases
- Searching recent copied code snippets, logs, or notes without cloud sync
- Enforcing downstream taint policies on clipboard-sourced content

## Version & Compatibility
- Current repo version: `0.4.1` (registered npm version: `0.4.0`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
