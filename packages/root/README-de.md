# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Benanntes, nachvollziehbares Umgebungsprofil-Ledger für DeepSeek Harness (aktuelle Repo-Version: `0.1.4`; registrierte npm-Version: `0.1.3`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

**Root ist ein Umgebungsprofil-Ledger und Interpreter — es liest oder schreibt niemals `process.env`.** `ctx.env` und fünf `root_*`-Tools erfassen benannte Profile mit Vererbung, Sperrregeln und Herkunft pro Schlüssel und lösen sie in eine effektive Sicht auf, ohne Prozesse, Shells, Proxys oder `.env`-Dateien zu verändern.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, null Laufzeitabhängigkeiten, Node.js 22.19+ (oder 24.9+).

## Host-Dienst `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

Bietet `set`, `get`, `list`, `remove`, `resolve(name, { layer }?)` und `explain(name, key)` mit tiefen Kopien oder strukturierter Herkunft.

## Profilschema und Auflösung

- **Validierung**: Variablennamen entsprechen `^[A-Z_][A-Z0-9_]*$`; `vars` prüft auf geheimnisähnliche Werte (Fehler `secret_in_vars`; stattdessen `secretRefs` nutzen); `proxy` verbietet eingebettete Zugangsdaten; `deny` unterstützt Groß-/Kleinschreibung-unabhängige Globs (`A-Z a-z 0-9 _ . * -`, max. 128 Zeichen); unbekannte Felder werden abgelehnt.
- **Vererbung und Sichtbarkeitsgrenze**: `resolve()` führt Vorfahren bis zum Ziel über `vars`/`secretRefs`, `proxy` (feldweise), `pathPrepend` (reihenfolgetreu dedupliziert) und `deny` (Vereinigung in `denied` entfernt) zusammen. `{ layer }` erzwingt `user < workspace < agent` und wirft darüber `layer_forbidden`; `explain()` legt Werte gesperrter Schlüssel nie offen.

## Persistenz

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

Ist `stateFile` gesetzt, schreibt jedes `set`/`remove` atomar `{ "version": 1, "profiles": [...] }` im Modus `0600` (Speicher-Rollback bei Schreibfehler); beschädigter Zustand wirft `state_invalid`.

## Agent-Tools

| Tool | Zweck |
| --- | --- |
| `root_set` | Profil erstellen oder ersetzen (immer als `trust: agent`, `scope: agent` gespeichert) |
| `root_get` | Ein Profil lesen (wirft `profile_not_found`) |
| `root_list` | Alle Profile auflisten |
| `root_resolve` | Ein Profil an der `agent`-Obergrenze auflösen (ohne `layer`-Argument) |
| `root_explain` | Quelle, Überschreibungen oder Sperrgrund eines Schlüssels an der `agent`-Obergrenze erklären |

## Sicherheit und Einschränkungen

- Keine Umgebungsinjektion, Proxy-Installation oder Anmeldedaten-Auflösung; `root_set` kann keine Profile oberhalb der Vertrauensstufe `agent` anlegen; die Geheimnisprüfung in `vars` ist Best-Effort und ersetzt keinen Secret-Store.

## Tests und Lizenz

```sh
cd packages/root
node --test
```

Lizenz: MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
