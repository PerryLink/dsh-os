# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Local-first durchsuchbares Zwischenablage-Ledger mit `clipboard://<id>`-Handles, Geheimnis-Schwärzung und optionaler OS-Erfassung für DeepSeek Harness (aktuelle Repo-Version: `0.4.1`; registrierte npm-Version: `0.4.0`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Snip pflegt über `ctx.snip` und neun `snip_*`-Tools einen durchsuchbaren lokalen Zwischenablage-Verlauf, lässt OS-Erfassung standardmäßig aus, schwärzt Geheimnisse (`[redacted:<reason>]`) und markiert jeden Eintrag mit `tainted: true` und `taintSource: "clipboard"`.**

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.snip` und Konfiguration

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

- Die Suche liefert einen Standard-`os.result/v1`-Envelope mit `clipboard://<id>`-Handles.
- Standardmäßig bleiben Einträge `ttlMs` (24 Std.) erhalten, begrenzt auf `maxEntries` (200) und `maxBytes` (64 KiB); `stateFile` schreibt atomar Klartext-JSON im Modus `0600`.

## Optionale OS-Erfassung und Taint-Tokens

- **OS-Zwischenablage-Erfassung**: `capture.enabled` ist standardmäßig `false`; bei Aktivierung werden Windows WinRT/`Get-Clipboard`, macOS `pbpaste` oder Linux `wl-paste`/`xclip` genutzt.
- **Taint-Isolation**: Jeder Eintrag erhält `tainted: true` und `taintSource: "clipboard"`. `snip_get` erzeugt ein prozesslokales 256-Bit-`taintToken` (gültig für `taintTtlMs`, Standard 15 Min., max. `taintMaxTokens`, niemals in `stateFile` gespeichert), überprüfbar per `verifyTaintToken`.

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `snip_add` | Zwischenablage-Eintrag manuell hinzufügen |
| `snip_capture` | Einmalig aus der OS-Zwischenablage erfassen (erfordert aktivierte Erfassung) |
| `snip_watch_start` | Polling-Überwachung der OS-Zwischenablage starten |
| `snip_watch_stop` | Polling-Überwachung beenden |
| `snip_search` | Verlauf in einem `os.result/v1`-Envelope durchsuchen |
| `snip_get` | Vollständigen Inhalt per Handle lesen und prozesslokales `taintToken` ausstellen |
| `snip_list` | Zusammenfassungen aktueller Einträge auflisten |
| `snip_forget` | Einen Eintrag entfernen |
| `snip_clear` | Zwischenablage-Ledger leeren |

## Sicherheit und Einschränkungen

- `excludeSecrets: true` ersetzt geheimnisähnliche Texte nach Best-Effort durch `[redacted:<reason>]` und ersetzt keinen Secret-Store.
- `taintToken`-Werte existieren ausschließlich im Speicher für `taintTtlMs` und verfallen beim Neustart; bei gesetztem `stateFile` wird Klartext-JSON im Modus `0600` gespeichert.

## Tests und Lizenz

```sh
cd packages/snip
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
