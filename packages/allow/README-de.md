# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Widerrufbare Fähigkeits-Grants und auditfähige Berechtigungszentrale für DeepSeek Harness (aktuelle Repository-Version: `0.4.1`; veröffentlichter Registereintrag: `0.4.0` — unveröffentlichte Versionen werden nicht als neueste npm-Version bezeichnet).

`dsh-allow` stellt die Host-Schnittstelle `ctx.allow` sowie Modell-Werkzeuge (`request`/`wait`/`list`/`check`) bereit, standardmäßig im Speicher mit optionaler atomarer JSON-Persistenz (`fsync`). Freigaben folgen einem zweistufigen Protokoll: Das Modell kann nur eine ausstehende `Request` eröffnen, nur ein Mensch entscheidet über `approve`/`deny`, und die Freigabe erzeugt im selben atomaren Schreibvorgang einen `Grant` mit Nutzungsbudget (Standard 1 Nutzung, atomar vor Ausführung verbraucht).

> **Dies ist eine Steuerungsebene, keine Sandbox. Autorisierung außerhalb einer Benutzerrunde erfolgt über Grants.**

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Open-Source-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-allow
```

Keine Laufzeitabhängigkeiten, kein Build-Schritt, Node.js 22+.

## Host-Schnittstelle & Service-API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| Methode | Ergebnis |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | Ausstehende `Request` (`maxUses` in `1..100`; privilegierte Felder liefern `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }` gebunden an `requestHash` in einem atomaren Schreibvorgang; kann Scope/Budget nur einschränken |
| `deny({ id, by, reason })` | `{ request }`; endgültig und idempotent |
| `requests({ status?, subject? })` | Nach exaktem `status`/`subject` gefilterte `Request[]` |
| `wait(id, { timeoutMs?, subject? })` | Polling einer `Request` (Standard 5s, max. 25s) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | Klassischer Admin-Pfad zur direkten Ausstellung |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`; verbraucht 1 Nutzung bei Freigabe |
| `revoke(id, { subject }?)` | Widerruft einen `Grant` (idempotent) |
| `list(filter?)` | Gefilterte `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | Audit-Ereignisse (max. 200 Checks, 2000 gesamt) und Zähler |

Scopes unterstützen `*`, Präfix-Wildcards (`repo:*`), exakte Treffer (`repo:src`) und Arrays. Standard-TTL: 24 Stunden für Grants (max. 30 Tage), 10 Minuten für Requests (max. 30 Minuten).

## Agenten-Werkzeuge

Standardoberfläche: `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (kein Selbst-Genehmigen durch das Modell). Admin-Werkzeuge (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) werden nur mit `exposeAdminTools: true` registriert.

- `allow_check` — prüft `subject`/`capability`/`scope`, verbraucht 1 Nutzung und liefert `remainingUses`.
- `allow_request` — legt eine ausstehende `Request` an (`maxUses` Standard 1, max. 100).
- `allow_wait` — fragt den Status einer Anfrage ab (Standard 5s, max. 25s).
- `allow_requests` — listet nur ausstehende Anfragen des angegebenen `subject`.

## Persistenz

Standardmäßig im Speicher. Mit `config.stateFile` werden Grants, Requests, Zähler und Audit-Log über eine temporäre Datei (Modus `0600`) + `fsync` + atomares `rename` gespeichert (Schema-Version `2`, kompatibel mit der `dsh-os approvals` CLI). Beschädigte Zustände scheitern fail-closed mit `E_STATE`.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## Sicherheitsmodell

- **Fail closed**: Unbekannte, abgelaufene, widerrufene, verbrauchte oder beschädigte Zustände werden nie erlaubt; Schreibfehler setzen Zähler im Speicher zurück.
- **Keine Selbstfreigabe**: Standard-Werkzeuge können keine Grants ausstellen oder freigeben.
- **Hash-Bindung & atomarer Verbrauch**: `approve` prüft `requestHash` und begrenzt standardmäßig auf 1 Nutzung gegen Replay.
- **Ablehnung vor Erlaubnis & keine Geheimnisse**: Überschreibt keine DSH-Ablehnungen; speichern Sie keine Zugangsdaten in `evidence`.

## Tests

```sh
cd packages/allow
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst an **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
