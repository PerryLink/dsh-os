# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Typisierte Aktionsregistrierung und Agenten-Aktionsbus für DeepSeek Harness (aktuelle Repository-Version: `0.7.2`; veröffentlichter Registereintrag: `0.7.1` — unveröffentlichte Repository-Versionen werden nicht als neueste npm-Version bezeichnet).

Act ist ein **Aktionsbus**, kein Repository-Task-Runner: Plugins registrieren einmal typisierte `ActionDescriptor`-Definitionen, und Menschen, Agenten sowie Frontends rufen dieselben Aktionen über eine gemeinsame Registrierung mit Grant-Prüfung, Vorschau (preview) und Rückgängigmachen (undo) auf. Es bleibt kompatibel zu `echo` / `now` / `list`, bietet `fs.read` / `fs.write` / `fs.list` / `fs.undo`, ein doppeltes Grant-Gate für kontaminierte Schreibvorgänge und `os.result/v1`-Umschläge.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Open-Source-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-act
```

Reines ESM, Node.js 22+, keine Laufzeitabhängigkeiten und kein Build-Schritt.

## Konfiguration

Beim Mounten des Plugins kann ein optionales Konfigurationsobjekt übergeben werden:

```js
apply(ctx, {
  workdir: '/home/me/project', // erlaubtes absolutes Wurzelverzeichnis, Standard process.cwd()
  maxReadBytes: 256 * 1024,    // Standard 256 KiB
  maxWriteBytes: 1024 * 1024,  // Standard 1 MiB
})
```

`workdir` wird beim Mounten per `realpath` kanonisiert und muss als Verzeichnis existieren. Alle Dateisystemaktionen sind auf diesen Verzeichnisbaum beschränkt.

## Integrierte Aktionen

| id | Risiko | Argumente | Ergebnis |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` begrenzt die Ausgabe auf `maxReadBytes` (Standard 256 KiB); `maxBytes` pro Aufruf kann das Limit nur senken.
- `fs.write` schreibt in eine temporäre Nachbardatei und benennt atomar um; Überschreitung von `maxWriteBytes` liefert `E_TOO_LARGE`, und kontaminierte Aufrufe benötigen zusätzlich den Grant `:tainted`.
- `fs.list` liefert absolute Pfade (`limit` Standard 200, max. 1000); `recursive: true` folgt keinen Symlinks.
- `act_list` gibt das `risk` jeder Aktion zurück.

## Pfadsicherheit

Jedes `path`-Argument muss:

1. Ein absoluter Pfad sein (relative Pfade schlagen mit `E_PATH` fehl).
2. Weder NUL-Bytes noch `..`-Segmente enthalten.
3. Per `realpath` innerhalb von `workdir` kanonisieren.
4. Symlinks außerhalb von `workdir` mit `E_PATH_OUTSIDE` abweisen.

Dies ist Pfad-Containment, keine Betriebssystem-Sandbox.

## Grants

`read`-Aktionen laufen direkt. `write`- und `danger`-Aktionen prüfen zuerst den optionalen `Allow`-Dienst:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

Fehlt `Allow`, tritt ein Fehler auf, wird abgelehnt oder fehlt `subject`, schlägt `invoke()` fail-closed mit `grant_required` fehl.

## Kontaminierte Schreibvorgänge (Tainted writes)

Bei `meta.tainted === true` oder nicht-leerem `meta.taintToken` führt `invoke()` zwei Prüfungen nacheinander aus:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

Fehlt einer der Grants, wird `grant_required` mit der fehlenden `capability` zurückgegeben. `preview: true` läuft vor Grant-Prüfungen und berührt die Festplatte nicht.

## Vorschau (Preview)

Schreibvorgänge lassen sich ohne Grant und ohne Festplattenzugriff vorab prüfen:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

Validiert Pfad, Text und Größenlimits, berechnet ein Zeilen-Diff und ändert keine Dateien.

## Rückgängig (Undo)

Ein erfolgreiches `fs.write` liefert ein einmaliges `undoToken`:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- Bestehende Dateien werden atomar wiederhergestellt; neue Dateien werden entfernt.
- Zufällige UUID, 5 Minuten gültig, nur im Speicher (max. 16 Einträge / 1 MiB pro Eintrag).
- Bei externer Änderung wird `E_UNDO_STALE` geliefert.

## Service-API

Das Plugin stellt `ctx.act` bereit:

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

Wichtige Fehlercodes: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## Agenten-Werkzeuge

- `act_list` — schreibgeschützt; optionales `query`, gibt `os.result/v1`-Umschlag und das `actions`-Array zurück.
- `act_invoke` — `id` erforderlich; `args`, `preview`, `tainted`, `taintToken` optional.

## Tests

```sh
cd packages/act
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst an **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
