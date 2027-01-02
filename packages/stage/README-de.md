# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Anzeige-, Fenster- und Space-Topologieprotokoll mit relativen Zonenlayouts, rückgängig machbarer Absicht und optionalen nativen Adaptern für DeepSeek Harness (aktuelle Repo-Version: `0.2.2`; registrierte npm-Version: `0.2.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Stage verwaltet Anzeige- und Fenstertopologie über `ctx.stage` und acht `stage_*`-Tools mit `0..1`-Zonenkoordinaten relativ zu `workArea`, per `topologyHash` geschützten rückgängig machbaren Layout-Absichten und optionalen experimentellen nativen Adaptern (`mock` als Standard).**

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.stage` und Zonenlayouts

```js
apply(ctx, { adapter: 'mock' }) // oder 'macos' / 'windows'
const stage = ctx.get('stage')
```

- Definiert auflösungsunabhängige `0..1`-Zonenlayouts relativ zur `workArea` jeder Anzeige.
- Protokolliert jede Layout-Anwendung als rückgängig machbare Absicht mit `topologyHash`-Prüfung (`stale_topology` bei Abweichung).

## Optionale experimentelle native Adapter

- **`mock`** (Standard): deterministischer In-Memory-Adapter für Planung und Tests.
- **`macos`**: JXA/AX-Adapter, erfordert Bedienungshilfen (Accessibility) und Automation (keine Bildschirmaufnahme erforderlich).
- **`windows`**: PowerShell-`Add-Type`-P/Invoke-Adapter mit PMv2-DPI und sichtbarem DWM-Fensterrahmen.
- **Linux / Wayland**: derzeit nicht unterstützt.

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `stage_topology` | Aktuelle geplante Anzeige- und Fenstertopologie lesen |
| `stage_layout_set` | Benanntes relatives Zonenlayout definieren oder aktualisieren |
| `stage_layout_apply` | Layout mit `topologyHash`-Prüfung anwenden und rückgängig machbare Absicht aufzeichnen |
| `stage_layout_list` | Gespeicherte Layouts auflisten |
| `stage_undo` | Letzte Layout-Änderung rückgängig machen |
| `stage_live_topology` | Live-Fenstertopologie über den nativen Adapter beobachten |
| `stage_live_move` | Explizit beobachtete Fenster-ID verschieben |
| `stage_live_resize` | Größe einer explizit beobachteten Fenster-ID ändern |

## Sicherheit und Einschränkungen

- Akzeptiert nur explizit beobachtete Fenster-IDs (lehnt `all`, `*` und unbeobachtete IDs ab) und liest niemals Fenstertitel.
- Native Adapter führen feste Skripte mit `shell: false` aus, erzwingen Read-before-Write (`expect`) und begrenzen Timeouts auf 5 s (macOS) bzw. 8 s (Windows).

## Tests und Lizenz

```sh
cd packages/stage
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
