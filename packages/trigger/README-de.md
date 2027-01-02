# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> In-Memory-Event-zu-Aktion-Trigger-Fabric mit Deduplizierung, Bedingungs-DSL, Cooldowns und `agent` / `fs` / `webhook`-Quellen für DeepSeek Harness (aktuelle Repo-Version: `0.4.1`; registrierte npm-Version: `0.4.0`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Trigger leitet Ereignisse über `ctx.triggers` und sieben `trigger_*`-Tools an Aktionen weiter: At-least-once-Zustellung mit Deduplizierung, `cooldownMs` pro Trigger, auf 2 KiB begrenzte geschwärzte Payload-Projektion und Taint-Weitergabe von Quellen.**

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.triggers` und Ausführungssemantik

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- Nur im Arbeitsspeicher; bietet At-least-once-Zustellung mit Deduplizierung, Bedingungs-DSL und `cooldownMs` pro Trigger.
- `runs()` speichert eine auf 2 KiB begrenzte geschwärzte `payload`-Projektion samt Anzeige-`path`.

## Integrierte Ereignisquellen

- **`agent`**: abonniert `session/event`, `agent/error` und `agent/status`.
- **`fs`**: nicht-rekursiver Snapshot-Diff über `ctx.fs.watch` mit `debounceMs: 300`.
- **`webhook`**: bindet `POST /os-trigger/<token>` auf `ctx.webServer`, standardmäßig nur Loopback (außer `allowNonLoopback: true`), begrenzt durch `maxBodyBytes: 262144` und `replayWindowMs: 300000`, mit optionaler HMAC-Prüfung `x-dsh-trigger-signature-256` über `secretEnv`.

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `trigger_register` | Trigger mit Ereignisfilter, Bedingungs-DSL und `cooldownMs` registrieren |
| `trigger_list` | Registrierte Trigger auflisten |
| `trigger_fire` | Ereignis manuell auslösen (ohne Taint) |
| `trigger_runs` | Aktuelle Trigger-Läufe und 2-KiB-Payload-Projektionen prüfen |
| `trigger_sources` | Status der Quellen `agent` / `fs` / `webhook` auflisten |
| `trigger_source_start` | Eine Ereignisquelle starten |
| `trigger_source_stop` | Eine Ereignisquelle stoppen |

## Sicherheit und Taint-Weitergabe

- Quellgetriebene Läufe tragen `tainted: true` und `taintSource` in der Laufzeile und in der Payload-Projektion; nur manuelle `trigger_fire`-Läufe bleiben untainted.
- `webhook` akzeptiert standardmäßig nur Loopback-Anfragen und schützt den Zugang mit HMAC-Signatur sowie `replayWindowMs`-Replay-Schutz.

## Tests und Lizenz

```sh
cd packages/trigger
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
