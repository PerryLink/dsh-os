# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Quellenübergreifende Evidenzsuche und überprüfbare `dsh://`-Referenzauflösung für DeepSeek Harness (aktuelle Repo-Version: `0.5.2`; registrierte npm-Version: `0.5.1`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Seek aggregiert Evidenz über mehrere Quellen hinweg über `ctx.evidence` und vier `seek_*`-Tools und liefert überprüfbare `dsh://<source>/<id>`-Referenzen in einem `os.result/v1`-Envelope.** Jeder zusammengeführte Treffer wird mit `tainted: true` und `taintSource` markiert, Teilergebnisse bleiben über `Promise.allSettled` bei Fehlern erhalten, und optionale First-Party-Provider werden automatisch erkannt.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- Liefert einen Standard-`os.result/v1`-Envelope (`limit` Standard `10`, max. `50`, mit `offset` und `timeoutMs` Standard `10000`).
- Führt Provider parallel via `Promise.allSettled` aus, sodass bei einzelnen Fehlern oder Timeouts Teilergebnisse erhalten bleiben und Fehler in `errors` stehen.
- Jeder zusammengeführte Treffer trägt `tainted: true` und `taintSource`; Referenzen folgen `dsh://<source>/<id>` (max. 512 Zeichen).

## Integrierte First-Party-Provider

`seek_register_defaults` (oder automatische Erkennung) bindet optional drei First-Party-Provider ein:

- **`locator`**: nutzt `locator_find` (Inhaltsmodus) und `locator_resolve` (Metadatenmodus); erzwingt fail-closed `pathPrefix=<cwd>` und liefert ohne `cwd` `E_UNAUTHORIZED`.
- **`memento`**: fragt `ctx.memory.query` strikt mit `scope: "user-global"` und `agentKey` ab — niemals den Workspace-Scope.
- **`trace`**: bindet `ctx.trace.search`/`list` nur über das aktive Ledger ein und liefert `resolvable: true` sowie `tainted: true`.

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `seek_search` | Registrierte Provider durchsuchen und eine `os.result/v1`-Seite zurückgeben |
| `seek_resolve` | Eine `dsh://<source>/<id>`-Referenz vollständig auflösen |
| `seek_providers` | Registrierte Provider und ihre Fähigkeiten auflisten |
| `seek_register_defaults` | Verfügbare First-Party-Provider (`locator` / `memento` / `trace`) automatisch erkennen und registrieren |

## Sicherheit und Einschränkungen

- Alle zusammengeführten Treffer sind als nicht vertrauenswürdig (`tainted: true`, `taintSource`) markiert, damit nachgelagerte Richtlinien sie explizit isolieren können.
- `locator` erzwingt ein fail-closed Arbeitsverzeichnis-Präfix; `memento` greift niemals auf Workspace-Speicher zu.
- `timeoutMs` begrenzt jede Suche und Auflösung, damit langsame Provider die Pipeline nicht blockieren.

## Tests und Lizenz

```sh
cd packages/seek
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
