# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Kanal-Registry und lokales Zustellungs-Ledger für DeepSeek-Harness-Benachrichtigungen (aktuelle Repo-Version: `0.1.2`; registrierte npm-Version: `0.1.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Nur Routing und lokales Ledger — es ist kein realer Kanal implementiert und nichts verlässt den Prozess.** `ctx.notify` verwaltet registrierte Kanäle, routet `send()` und protokolliert jeden Versuch. Da `dsh-notify` auf npm vergeben ist, erscheint dieses Modul als `dsh-buzz` (Produktname **Notify**).

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Open-Source-Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-buzz
```

Keine Laufzeitabhängigkeiten, reines ESM, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // Transport gehört externen Adaptern; es sind keine realen Kanäle gebündelt
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // neueste zuerst
ctx.notify.clear()
```

| Methode | Zweck |
| --- | --- |
| `registerChannel({ name, send })` | Registriert einen Adapter und gibt `{ name }` zurück; doppelte Namen werfen `E_CONFLICT`. |
| `channels()` | Registrierte Kanalnamen in Registrierungsreihenfolge. |
| `send({ channel, title, body?, priority?, dedupeKey? })` | Routet eine Nachricht und liefert `{ delivery, deduped }`; `priority` ist `low`/`normal`/`high`/`urgent` (Standard `normal`); unbekannter Kanal lehnt ohne Eintrag mit `E_UNAVAILABLE` ab. |
| `history(limit = 50)` | Zustellungsdatensätze neueste zuerst (1–1000). |
| `clear()` | Leert Ledger und Dedupe-Speicher und liefert `{ cleared }`; registrierte Kanäle bleiben erhalten. |

Jeder Eintrag `{ id, channel, ok, error, at }` wird eingefroren gespeichert und als Kopie gelesen. **Adapterfehler werden protokolliert statt geworfen**; nur Routing-/Eingabefehler lehnen ab.

## Deduplizierung und Plugin-Konfiguration

- **Globale `dedupeKey`-Idempotenz**: im Standardfenster von 5 Minuten wird ein Schlüssel kanalübergreifend einmal zugestellt; Wiederholungen liefern das ursprüngliche `delivery` mit `deduped: true` ohne Adapteraufruf. Fehlversuche belegen den Schlüssel ebenfalls; `clear()` setzt ihn zurück (nur prozesslokal).
- **Plugin-Konfiguration**: `dedupeWindowMs` (positive ms) und `now` (Testuhr-Funktion).

## Agent-Tools

| Tool | Argumente | Rückgabe |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, optional `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | keine | `{ channels }` |
| `notify_history` | optional `limit` | `{ history }` |

## Fehlercodes

| Code | Bedeutung |
| --- | --- |
| `E_UNAVAILABLE` | Angeforderter Kanal ist nicht registriert |
| `E_CONFLICT` | Kanalname ist bereits registriert |
| `E_INVALID_ARGUMENT` | Ungültige Konfiguration, Kanal, Titel, Text, Priorität, Schlüssel oder Limit |

## Grenzen

- Reiner Router und lokales Ledger: kein Netzwerk, keine Persistenz, keine Telemetrie, keine gebündelten Transportadapter. Das Ledger belegt den lokalen Versuch, nicht die externe Zustellung.

## Tests und Lizenz

```sh
cd packages/notify
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
