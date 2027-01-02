# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Freigabe-SLA, Bestätigung, Eskalation und unveränderliche Audit-Belege für DeepSeek Harness mit optionalem, per Allow-Grant abgesichertem Webhook-/ntfy-Versand (aktuelle Repo-Version: `0.4.2`; registrierte npm-Version: `0.4.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Ring ist ein Freigabe-SLA-Ledger — keine Benachrichtigungs-App und kein Remote-Freigabepfad.** Standardmäßig arbeitet es vollständig offline: keine aktiven Kanäle, keine URL, keine Sockets, nur lokale unveränderliche Belege. `ack` ist keine Freigabe, `ring_notify` alarmiert nur, und die endgültige Entscheidung trifft stets die Web-/Host-Freigabe.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Open-Source-Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-ring
```

Keine Laufzeitabhängigkeiten, reines ESM, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. Host erteilt Egress-Grant (Ring stellt selbst niemals Grants aus)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Explizite Kanal-Aktivierung (Konfiguration erzeugt kein Netzwerk-I/O)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

Bietet `raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get` und `receipts`.

## Benachrichtigungskanäle und Grant-gesicherter Versand

- **Standardmäßig offline**: Kanal-Registry startet leer; explizite Aktivierung über Plugin-Config `channels` oder `configureChannels({ webhook?, ntfy?, console? })`. `webhook` unterstützt HMAC `X-Ring-Signature: sha256=<hex>` und 5 s Timeout; `ntfy` nutzt standardmäßig `https://ntfy.sh`; `console` schreibt nur auf stdout. Payloads enthalten keine Begründungen, Tool-Argumente, Pfade, Geheimnisse oder Freigabe-Callbacks.
- **Grant-gesicherter Versand**: prüft vor jedem Versand `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })`. `requireGrant` ist standardmäßig `true` (`false` nur für Tests/Migration). Automatisches `tick()` nutzt das konfigurierte `subject` und schreibt bei fehlender Freigabe einen `blocked`-Beleg; `notify()`/`ring_notify` lehnen fehlendes `subject` mit `E_INVALID_ARGUMENT` und fehlenden Grant ohne Beleg mit `E_DENIED` (`subcode: 'grant_required'`) ab.

## SLA-Zustände und unveränderliche Belege

- **Standardkette**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, Ablauf nach 60 Min. (`expired`). Bestätigte (`ack`) Fälle eskalieren nicht weiter; abgelaufene Fälle öffnen nur über `escalate(id, { to })` (Entscheidungen markiert als `late`); jedes `tick` erzeugt höchstens eine Aufhol-Eskalation der höchsten fälligen Stufe.
- **Unveränderliche Belege**: `kind` ist `delivery`, `blocked`, `escalation`, `ack`, `decision` oder `expiry` mit stabilem `dedupeKey` (`<caseId>:t<level>:<channel>`), eingefroren gespeichert und als defensive Kopien gelesen.

## Agent-Tools

| Tool | Argumente |
| --- | --- |
| `ring_raise` | `source`, optional `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, optional `to` |
| `ring_list` | optional `status` |
| `ring_receipts` | `id` |
| `ring_channels` | keine |
| `ring_notify` | `id`, optional `channel` (leitet strikt `exec.subject` weiter) |
| `ring_tick` | optional `at` (Epoch-ms) |

Es gibt bewusst kein modellseitiges `ring_resolve`; nur die Mensch-/Host-Freigabestelle erfasst die endgültige Entscheidung.

## Fehlercodes

| Code | Bedeutung |
| --- | --- |
| `E_STATE` | Ungültiger Zustandsübergang (z. B. `ack`/`resolve` auf geschlossenem/abgelaufenem Fall) |
| `E_NOT_FOUND` | Unbekannte Fall-`id` |
| `E_INPUT` | Ungültiges Argument, Risiko, Status, Zeitstempel, Ziel oder Kanal-Config |
| `E_INVALID_ARGUMENT` | `notify()`/`ring_notify` ohne `subject` bei aktivem `requireGrant` |
| `E_DENIED` | Kein aktiver `ring:notify`-Grant (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | Ungültige `ttlMs` oder ungültige/doppelte Eskalationskette |
| `E_UNAVAILABLE` | Kanal nicht konfiguriert, Versandfehler oder Timeout |

## Grenzen

- Keine Persistenz, Telemetrie, eingehender Webserver, Remote-Freigabe oder automatischer Netzwerkzugriff; Timeout-Standard 5 s und Fehler werden niemals zu Freigabeentscheidungen.

## Tests und Lizenz

```sh
cd packages/ring
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
