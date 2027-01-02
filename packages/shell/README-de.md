# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Optionale Web-Seitenleisten-UI-Shell, View-Registrierung und eigentümerexklusive JSON-HTTP-Brücke für DeepSeek Harness (aktuelle Repo-Version: `0.4.1`; registrierte npm-Version: `0.4.0`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**OS Shell liefert eine `ctx.osShell`-View-Registrierung, ein handgeschriebenes React-Client-Bundle (`ui/client.js`, `dsh.client.platform: "web"`, ohne Build-Schritt) und eine eigentümerexklusive JSON-HTTP-Brücke.** Das Seitenleisten-Panel **OS** vereint Approvals, Activity, Act, Snip und Check.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+); der Host stellt React für den Client bereit.

## Host-Dienst `ctx.osShell` und Seitenleisten-Views

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

Das Seitenleisten-Panel **OS** enthält fünf Tabs:

- **Approvals**: an `allow.requests` gekoppelt zur Prüfung offener Freigabeanfragen.
- **Activity**: zeigt den kombinierten Audit-Strom von Allow und Act.
- **Act**: führt kontrollierte Aktionen unter dem festen Subjekt `ui:os-shell` aus.
- **Snip**: durchsucht Einträge im Zwischenablage-Ledger.
- **Check**: prüft das neueste Diagnoseergebnis.

## Eigentümerexklusive HTTP-Brücke

Bindet eigentümerexklusive JSON-Routen auf `ctx.webServer` mit `cache-control: no-store` ein:

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `os_shell_views` | Registrierte OS-Shell-Views auflisten |
| `os_shell_open` | Öffnen einer registrierten View anfordern |
| `os_shell_close` | Schließen einer offenen View anfordern |

## Sicherheit und Einschränkungen

- Nur im Arbeitsspeicher; erstellt niemals Berechtigungen und genehmigt nie automatisch.
- Approvals erfordert eine menschliche `by`-Kennung und lehnt Präfixe wie `agent:`, `session:`, `tool:`, `plugin:`, `ui:` sowie Selbstfreigaben ab.
- UI-Act-Aufrufe laufen unter dem festen Subjekt `ui:os-shell` und unterliegen weiterhin allen bestehenden Freigaberegeln.

## Tests und Lizenz

```sh
cd packages/shell
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
