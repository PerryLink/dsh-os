# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Optional web sidebar UI shell, view contribution registry, and owner-only JSON HTTP bridge for DeepSeek Harness (current repo version: `0.4.2`; registered npm version: `0.4.1`; unpublished repo versions are not npm latest).

**OS Shell provides a `ctx.osShell` view registry, a hand-written React client bundle (`ui/client.js`, `dsh.client.platform: "web"`, no build step), and an owner-only JSON HTTP bridge.** Its **OS** sidebar panel brings Approvals, Activity, Act, Snip, and Check together in one surface.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+); the host provides React for the client bundle.

## Host service `ctx.osShell` & sidebar views

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

The **OS** sidebar panel ships with five tabs:

- **Approvals**: connects to `allow.requests` for reviewing pending authorization requests.
- **Activity**: displays the combined Allow and Act audit stream.
- **Act**: invokes controlled actions under the fixed subject `ui:os-shell`.
- **Snip**: searches entries in the clipboard ledger.
- **Check**: inspects the latest diagnostic check result.

## Owner-only HTTP bridge

Mounts owner-only JSON endpoints on `ctx.webServer` with `cache-control: no-store`:

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Agent tools

| Tool | Purpose |
| --- | --- |
| `os_shell_views` | List registered OS Shell views |
| `os_shell_open` | Request opening a registered view |
| `os_shell_close` | Request closing an open view |

## Security & limitations

- In-memory only; never mints grants or auto-approves requests.
- Approvals require a human `by` identifier and reject `agent:`, `session:`, `tool:`, `plugin:`, `ui:` prefixes as well as self-approval.
- UI Act invocations run as the fixed subject `ui:os-shell` and remain subject to existing authorization gates.

## Tests & License

```sh
cd packages/shell
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
