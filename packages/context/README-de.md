# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Schreibgeschütztes Kontext-Provider-Protokoll für DeepSeek Harness (aktuelle Repository-Version: `0.1.1`; veröffentlichter Registereintrag: `0.1.0` — unveröffentlichte Versionen werden nicht als neueste npm-Version bezeichnet).

`dsh-scene` (Produktname **Context**) liefert die `ctx.context`-Provider-Registrierung und den parallelen Snapshot-Vertrag: Jeder Provider liefert eine beliebige Teilmenge aus `app`, `window`, `selection`, `clipboard` und `files`, und `snapshot()` führt sie nach Provider-Namen mit Fehlerisolierung zusammen. **Context liest niemals die OS-Zwischenablage** (Zwischenablageverlauf gehört zu `dsh-snip`) und liest keine echten Fenster oder Textauswahlen.

> `dsh-context` auf npm gehört zu einem anderen Projekt; dieses Modul wird als `dsh-scene` veröffentlicht.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Open-Source-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-scene
```

Wird über `cordis.patch.yml` gemountet und stellt `ctx.context` bereit. Erfordert Node.js 22.19+ (oder 24.9+), keine Laufzeitabhängigkeiten, kein Build-Schritt.

## Service & Snapshot

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- Ruft `get()` aller gewählten Provider parallel auf, führt Ergebnisse nach Namen zusammen und klont Payloads tief.
- Ein fehlerhafter Provider lässt den Snapshot nicht scheitern; Fehler landen in `errors` als `{ provider, code, message }` (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- Doppelte Namen werfen `E_CONFLICT`; unbekannte Namen werfen `E_NOT_FOUND`.

## Provider-Protokoll (Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` und `get` sind erforderlich; `get()` liefert eine beliebige Teilmenge der fünf Felder. Context deklariert keine OS-Fähigkeiten und führt keinen OS-Zugriff aus.

## Agenten-Werkzeuge

| Werkzeug | Argumente | Ergebnis |
| --- | --- | --- |
| `context_snapshot` | `providers` (optionales Array) | `dsh.context.snapshot/v1`-Objekt |
| `context_providers` | keine | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | keine | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` registriert idempotent einen synthetischen `demo`-Provider ohne OS-Zugriff.

## Funktionsumfang

- **Enthalten**: Provider-Registrierung/-Abmeldung, parallele Snapshots, Fehlerisolierung, Feldvalidierung und die drei Agenten-Werkzeuge.
- **Nicht enthalten**: Echte Erkennung aktiver Apps, Fensterauflistung, Textauswahl-Reader, OS-Zwischenablagezugriff oder Netzwerk-I/O.

## Tests

```sh
cd packages/context
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst an **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
