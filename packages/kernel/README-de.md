# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Schlanker Capability-Kernel für `dsh-os`: Deskriptor-Protokoll, Registry, Legacy-Tool-Brücke, sechs `os_*`-Verben, Allow-Berechtigungsbrücke, Content-Hash-Taint-Gate und optionales Idempotenz-Journal (aktuelle Repo-Version: `0.6.1`; registrierte npm-Version: `0.6.0`; unveröffentlichte Repo-Versionen sind nicht das neueste npm-Release).

`dsh-os-kernel` ist eine Routing- und Protokollschicht, keine OS-Implementierung: Er speichert keine Zwischenablage, öffnet kein Fenster, führt keine Prüfungen aus und schreibt keine Fachdateien. Module bleiben eigenständig installier- und entfernbar.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Open-Source-Community-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-os-kernel
```

Keine Laufzeitabhängigkeiten, reines ESM, Node.js 22.19+ (oder 24.9+).

## Funktionsumfang

1. **Deskriptor-Protokoll**: `validateDescriptor()` / `normalizeDescriptor()` prüfen und normalisieren Fähigkeitsdeskriptoren (`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler` usw.).
2. **Registry & `KernelService`**: `register`, `list`, `search`, `resolve`, `invoke`, Lazy-Einträge, `E_CONFLICT` bei Kollisionen, 9 `E_*`-Fehlerklassen sowie `refreshLegacy({ scope })` und `stats()`.
3. **Sechs Gateway-Verben**: `os_find` (Fähigkeitskarten), `os_do` (`os.result/v1`-Ausführung), `os_request` (beantragt `cap:<id>` oder `cap:<id>:tainted` über `ctx.allow`), `os_observe` (aktualisiert und cached einen einmaligen Grant), `os_help` (Schritte und Risiken) und `os_status` (Module, `legacy`/`capabilities`-Zähler, Zustand).

## Berechtigungsbrücke und Content-Hash-Taint-Gate

- **Allow-Brücke**: `cap:<descriptor.id>` (z. B. `cap:act.fs.write`) verbindet `os_request` → `os_observe` (einmaliger Verbrauch im Cache nach `subject + id + Args-Fingerabdruck`, ohne Klartext-Argumente zu speichern) → `os_do`.
- **Content-Hash-Taint-Gate**: berechnet SHA-256 für Texte aus `snip_get`, `seek_resolve`, `trigger_runs` und `taintToken`-Antworten (In-Process-Registry mit maximal 256 Digests, keine Klartext-Logs). Das Schreiben eines registrierten Digests per `act.fs.write` verlangt neben dem Basis-Grant entweder `cap:act.fs.write:tainted` oder ein gültiges Einmal-`taintToken` (5 Min.); sonst liefert `os_do` `E_DENIED` (`subcode: "grant_required"`). Greift nur bei exakter Textwiederverwendung und ersetzt keine Sandbox.

## Idempotenz-Journal und Gateway-Only-Mount

- **Idempotenz-Journal**: `os_do` nutzt `idempotencyKey` im Speicher; mit `stateFile` werden bis zu 500 `{ argsHash, result }`-Einträge atomar mit Modus `0600` gespeichert (ohne Rohargumente; abweichende Argumente unter demselben Schlüssel ergeben `E_CONFLICT`).
- **Gateway-Only-Mount**: `gatewayOnly: true` in einem Scoped-Mount (Agent-Preset oder `agent.ctx`) blendet Nicht-`os_*`-Tools über `ctx.tools.restrict` aus, während die Legacy-Brücke die globale Sicht als `legacy.<tool>` für `os_find`/`os_do` verfügbar hält (globaler Mount schlägt geschlossen fehl). Ältere Hosts können `legacyTools` explizit übergeben.

## Einbindung und Legacy-Tool-Brücke

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // optional: wird bei erstem os_find / os_status verzögert ausgelöst
```

`refreshLegacy({ scope })` überspringt `os_*`, adaptiert übrige Tools per `fromTool()` als `legacy.<tool>` (Deskriptoren haben immer Vorrang) und normalisiert Ergebnisse in `os.result/v1`.

## Grenzen

- **Schlanker Kernel**: keine Fachmodule, kein Netzwerkzugriff; einzige optionale Persistenz ist `stateFile`.
- **Unabhängige Module**: der Kernel importiert keine Module, und Module laufen auch ohne Kernel.
- **Eigenständiger Umschlag**: keine Laufzeitabhängigkeiten; lokales `lib/envelope.js` spiegelt `os.result/v1`.

## Tests

```sh
cd packages/kernel
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst für **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
