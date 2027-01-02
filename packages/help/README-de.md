# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Schreibgeschützter Installations-Doktor und Erststart-Assistent für die `dsh-os`-Modulfamilie (aktuelle Repo-Version: `0.1.2`; registrierte npm-Version: `0.1.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

`dsh-help` stellt den Host-Dienst `ctx.help` sowie drei schreibgeschützte Agent-Tools bereit. Es liest den aktuellen Cordis-Kontext und liefert Diagnosen sowie geordnete Befehlspläne — **ohne jemals Pakete zu installieren, Prozesse zu starten, Dateien zu schreiben oder das Netzwerk zu kontaktieren**.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Open-Source-Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-help
```

Keine Laufzeitabhängigkeiten, kein Build-Schritt, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // ruft ctx.provide('help', service) auf
// oder Dienst beziehen:
const help = ctx.get('help')
```

`apply(ctx)` gibt den Dienst zurück und registriert die Tools, wenn `ctx.tools` vorhanden ist; der Dienst funktioniert auch eigenständig.

| Methode | Ergebnis |
| --- | --- |
| `doctor()` | Node- und DSH-Version (liest `ctx.get('dshVersion')`, dann `process.env.DSH_VERSION`), Status aller 11 `dsh-os`-Module und empfohlene Befehle. |
| `firstRun()` | Fünfstufiger Schnellstart mit je einem Befehl. |
| `installPlan(modules)` | Abhängigkeitsgeordnete `dsh plugin --profile web add ...`-Schritte für Paket-, Produkt- oder Dienstnamen. |

## Agent-Tools

| Tool | Parameter | Rückgabe |
| --- | --- | --- |
| `help_doctor` | keine | Zustandsbericht, fehlende Module und Installationsvorschläge (`ok: true` nur bei unterstütztem Node und ohne fehlende Module). |
| `help_first_run` | keine | Fünf Schnellstart-Schritte (Check installieren, Lauf erzeugen, vergleichen, Allow/Act installieren, Konfiguration anzeigen). |
| `help_install_plan` | `modules: string[]` | Deduplizierte, abhängigkeitsgeordnete Befehle (`executes: false`; leeres Array liefert leeren Plan; unbekannte Namen werfen `E_INVALID_ARGUMENT`). |

Alle drei Tools sind schreibgeschützt und geben verlustfreies JSON zurück. `help_install_plan` setzt `Check` an den Anfang und `Allow` vor `Act`.

## Grenzen

- **Keine Installation**: gibt nur Befehle aus, startet keine Prozesse und liefert stets `executes: false`.
- **Kein Netzwerk**: keine Verbindung zu Registry, Marktplatz oder Update-Endpunkten.
- **Kein Schreiben von Nutzerdaten**: ändert keine Profile, Zugangsdaten, Sitzungen oder Dateien; liest nur `ctx` und `DSH_VERSION`.
- **Kein versteckter Zustand**: jeder Aufruf berechnet frisch aus dem aktuellen Kontext.

## Tests

```sh
cd packages/help
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
