# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Versioniertes Workspace-Profil-Register für DeepSeek Harness: Kontext, Berechtigungs-Presets, Umgebungsreferenzen und Sitzungsstandards (aktuelle Repo-Version: `0.1.1`; registrierte npm-Version: `0.1.0`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Dieses Modul ist ein validiertes, versioniertes Profil-Register — keine aktive Laufzeit-Policy-Engine.** Es speichert Profile, zeigt Änderungen per `diff` an und löst eine einstufige Vererbung (`global` → Workspace) auf; `nest.profile.yml`-Erkennung und Sitzungs-/Sandbox-Anwendung sind noch nicht enthalten.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Open-Source-Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-nest
```

Reines ESM, keine Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// oder direkt instanziieren mit optionaler stateFile-Persistenz:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // schreibgeschützte Zusammenführung: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // Vorschau ohne Schreiben
```

Bietet `set`, `get`, `list`, `resolve`, `diff` und `remove`. Ohne `stateFile` verbleiben alle Daten im Prozessspeicher.

## Profilschema und Vererbung

- **Schemavalidierung**: unterstützt `path` (normalisierter absoluter Pfad oder `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (nur Referenz, keine Geheimnisse), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners` und `version` (Ganzzahl ≥ 1). Ungültige Eingaben werfen stabile Fehler-`code`s.
- **Einstufige Vererbung (`resolve`)**: `GLOBAL` (`"global"`) ist die Basis; skalare Felder werden vom Workspace überschrieben, `contextFiles`/`skills`/`owners` dedupliziert vereinigt (global zuerst) und `defaults`/`lifecycle` flach zusammengeführt; fehlt beides, wird `E_NOT_FOUND` geworfen.

## Versionierung, `diff` und Persistenz

- **Optimistische Versionierung**: neue Profile starten bei `version: 1`; `set()` ersetzt den gesamten Eintrag und erhöht um 1; veraltete oder ungültige Versionen scheitern mit `E_VERSION`.
- **`diff(path, patch)`**: validiert und normalisiert wie `set()` ohne zu schreiben und liefert `{ path, created, hasChanges, changes, current, next }`.
- **Atomare Persistenz**: mit `stateFile` wird unverschlüsseltes JSON atomar per Temp-Datei + `rename` mit Modus `0600` (Verzeichnis `0700`) geschrieben; defekte Snapshots werfen `E_STATE_INVALID`.

## Agent-Tools

| Tool | Argumente | Ergebnis |
| --- | --- | --- |
| `nest_set` | `path` (erforderlich), `profile` (erforderliches Objekt) | `{ profile }` |
| `nest_get` | `path` (erforderlich) | `{ profile }` (`E_NOT_FOUND` falls fehlend) |
| `nest_list` | keine | `{ profiles }` |
| `nest_diff` | `path` (erforderlich), `patch` | Ergebnis von `diff()` |
| `nest_remove` | `path` (erforderlich) | `{ path, removed }` |

Alle Tools akzeptieren `"global"` und arbeiten ausschließlich auf dem Nest-Register ohne Dateien, Berechtigungen oder Umgebung zu ändern.

## Grenzen

- Keine `nest.profile.yml`-Erkennung oder Dateiüberwachung; keine Durchsetzung in Sitzungen/Sandboxes; keine Aufrufe von Root, Allow oder Check; kein Netzwerk-I/O, keine Timer, Verschlüsselung oder Mehrrechner-Synchronisation.

## Tests und Lizenz

```sh
cd packages/nest
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
