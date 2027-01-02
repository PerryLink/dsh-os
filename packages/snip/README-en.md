# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Local-first searchable clipboard ledger with `clipboard://<id>` handles, secret redaction, and opt-in OS capture for DeepSeek Harness (current repo version: `0.4.1`; registered npm version: `0.4.0`; unpublished repo versions are not npm latest).

**Snip maintains a searchable local clipboard history through `ctx.snip` and nine `snip_*` tools, keeping OS capture off by default, redacting secrets (`[redacted:<reason>]`), and marking every entry `tainted: true` with `taintSource: "clipboard"`.**

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.snip` & configuration

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- Search returns a standard `os.result/v1` envelope with `clipboard://<id>` handles.
- Defaults retain entries for `ttlMs` (24 h), capped at `maxEntries` (200) and `maxBytes` (64 KiB); `stateFile` writes plain JSON atomically with mode `0600`.

## Opt-in OS capture & taint tokens

- **OS clipboard capture**: `capture.enabled` defaults to `false`; when enabled, reads via Windows WinRT/`Get-Clipboard`, macOS `pbpaste`, or Linux `wl-paste`/`xclip`.
- **Taint isolation**: every entry is tagged `tainted: true` and `taintSource: "clipboard"`. Calling `snip_get` mints a process-local 256-bit `taintToken` (valid for `taintTtlMs`, default 15 min, capped at `taintMaxTokens`, never persisted to `stateFile`) verified via `verifyTaintToken`.

## Agent tools

| Tool | Purpose |
| --- | --- |
| `snip_add` | Manually add a clipboard entry |
| `snip_capture` | Capture once from the OS clipboard (requires capture enabled) |
| `snip_watch_start` | Start polling the OS clipboard |
| `snip_watch_stop` | Stop clipboard polling |
| `snip_search` | Search clipboard history in an `os.result/v1` envelope |
| `snip_get` | Read full entry content by handle and mint a process-local `taintToken` |
| `snip_list` | List recent clipboard entry summaries |
| `snip_forget` | Remove one entry |
| `snip_clear` | Clear the clipboard ledger |

## Security & limitations

- `excludeSecrets: true` screens secret-like text into `[redacted:<reason>]` on a best-effort basis and does not replace a credential store.
- `taintToken` values live strictly in memory for `taintTtlMs` and expire on restart; if `stateFile` is configured, entries are stored as mode `0600` plain JSON.

## Tests & License

```sh
cd packages/snip
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
