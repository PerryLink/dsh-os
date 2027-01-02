# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Display, window, and space topology protocol with display-relative zone layouts, undoable intent, and opt-in native adapters for DeepSeek Harness (current repo version: `0.2.1`; registered npm version: `0.2.0`; unpublished repo versions are not npm latest).

**Stage manages display and window topology through `ctx.stage` and eight `stage_*` tools, using `0..1` zone coordinates relative to `workArea`, undoable layout intents guarded by `topologyHash`, and opt-in experimental native adapters (`mock` by default).**

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.stage` & zone layouts

```js
apply(ctx, { adapter: 'mock' }) // or 'macos' / 'windows'
const stage = ctx.get('stage')
```

- Defines display-relative `0..1` zone layouts over each display's `workArea` so plans stay resolution-independent.
- Records every layout application as undoable intent validated with `topologyHash`, rejecting stale state with `stale_topology`.

## Opt-in experimental native adapters

- **`mock`** (default): deterministic in-memory adapter for planning and testing.
- **`macos`**: JXA/AX adapter requiring Accessibility and Automation permissions (no Screen Recording permission required).
- **`windows`**: PowerShell `Add-Type` P/Invoke adapter using PMv2 DPI awareness and DWM visible frame bounds.
- **Linux / Wayland**: not currently supported.

## Agent tools

| Tool | Purpose |
| --- | --- |
| `stage_topology` | Read the current planned display and window topology |
| `stage_layout_set` | Define or update a named relative zone layout |
| `stage_layout_apply` | Apply a layout checked against `topologyHash` and record undoable intent |
| `stage_layout_list` | List saved layout definitions |
| `stage_undo` | Undo the most recent layout change |
| `stage_live_topology` | Observe live window topology via the configured native adapter |
| `stage_live_move` | Move an explicitly observed window id |
| `stage_live_resize` | Resize an explicitly observed window id |

## Security & limitations

- Accepts explicit observed window ids only (rejects `all`, `*`, and unobserved ids) and never reads window titles.
- Native adapters run fixed scripts with `shell: false`, enforce read-before-write (`expect`), and time out after 5 s on macOS / 8 s on Windows.

## Tests & License

```sh
cd packages/stage
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
