# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Schreibgeschützte Dateisystem-Snapshot-Manifeste mit Zulassungsliste und Wiederherstellungspläne für DeepSeek Harness (aktuelle Repository-Version: `0.2.2`; veröffentlichter Registereintrag: `0.2.1` — unveröffentlichte Versionen werden nicht als neueste npm-Version bezeichnet).

`dsh-timecapsule` (Produktname **Backup**) ist ein **schreibgeschütztes Inventar- und Planungswerkzeug, keine Backup-Engine**: Es erfasst Metadaten-Manifeste, vergleicht zwei Manifeste und erstellt Wiederherstellungspläne (`add`/`overwrite`/`delete`), **ohne jemals Dateien zu kopieren, zu verschieben, zu löschen oder zu schreiben**.

> `dsh-backup` auf npm gehört zu einem anderen Projekt; dieses Modul wird als `dsh-timecapsule` veröffentlicht.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Open-Source-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-timecapsule
```

Wird über `cordis.patch.yml` gemountet und stellt `ctx.backup` bereit. Keine Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+), kein Build-Schritt.

## Host-Service & Konfiguration

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // Standard [process.cwd()]
  maxFiles: 10_000,               // Hartes Limit: 10,000
  maxBytes: 100 * 1024 * 1024,    // Hartes Limit: 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // Hartes Limit: 10 MiB
  excludeSensitive: true,         // Standard-Ausschlüsse sensibler Pfade
  exclude: ['**/*.tmp'],          // Zusätzliche Ausschlüsse
  hash: 'sha256',                 // Optional; liest standardmäßig keinen Inhalt
})
```

`ctx.get('backup')` bietet `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore` und `forget`. Register und Audit-Log verbleiben ausschließlich im Speicher.

## Snapshot, Diff & Wiederherstellungsplan

- `snapshot({ root, include?, exclude? })` — sammelt Metadaten als `dsh.backup.snapshot/v1` (folgt keinen Symlinks).
- `diff(idA, idB)` — vergleicht Manifeste nach relativem Pfad `rel` und liefert `added`, `removed`, `changed` ohne Schreibzugriffe.
- `planRestore(id, { target })` — liefert schreibgeschütztes `dsh.backup.plan/v1` (`execute: false`); ein fehlendes `target` wird als leer behandelt und nicht erstellt.
- `audit(count?)` — liefert bis zu 200 aktuelle Audit-Einträge ohne Dateinamen.

## Pfadsicherheit, sensible Ausschlüsse & Limits

- `root` und `target` müssen absolute Pfade ohne `..` oder NUL sein und per `realpath` in `allowedRoots` liegen; `/` und das Home-Verzeichnis sind immer verboten (`E_FORBIDDEN_ROOT`).
- Standard-Ausschlüsse: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (über Agenten-Werkzeuge nicht deaktivierbar).
- Harte Limits: `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB; Überschreitungen scheitern fail-closed mit `E_LIMIT`.

## Agenten-Werkzeuge & Fehlercodes

| Werkzeug | Argumente | Ergebnis |
| --- | --- | --- |
| `backup_snapshot` | `root` (erforderlich), `include?`, `exclude?` | Snapshot-Manifest |
| `backup_diff` | `idA`, `idB` (erforderlich) | `diff()`-Bericht |
| `backup_plan_restore` | `id`, `target` (erforderlich) | `planRestore()`-Bericht |

Fehlercodes: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## Tests

```sh
cd packages/backup
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst an **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
