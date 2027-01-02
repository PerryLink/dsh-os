# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Optionaler Kosten-Adapter für DeepSeek Harness: Zähler-Passthrough, lokales USD-Budget-Ledger und Pre-Flight-Gate (aktuelle Repository-Version: `0.1.2`; veröffentlichter Registereintrag: `0.1.1` — unveröffentlichte Versionen werden nicht als neueste npm-Version bezeichnet).

**Dieses Modul ist ein Adapter, kein Zähler.** Kombinieren Sie es mit `dsh-cost-meter` für Ausgabenübersichten; `dsh-price` (Produktname **Cost**) verwaltet ausschließlich lokale USD-Budgets und das Pre-Flight-Gate — es **zählt keine Tokens, berechnet keine Preise, speichert keinen Verlauf und führt keine Netzwerkanfragen aus**.

> `dsh-cost` auf npm gehört zu einem anderen Projekt; dieses Modul wird als `dsh-price` veröffentlicht.

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Open-Source-Paket.

## Installation

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

Keine Laufzeitabhängigkeiten, kein Build-Schritt, Node.js 22.19+ (oder 24.9+).

## Abgrenzung

| Funktion | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| Token-Zählung, Preisberechnung, Ausgaben-Ledger | ja | **nein** |
| Installierten Zähler lesen | — | ja (`ctx.costMeter` / `ctx.cost`) |
| Lokales USD-Budget-Ledger | optional integriert | **ja** (`ctx.cost`) |
| Pre-Flight-Budget-Gate (`E_LIMIT`) | — | **ja** |
| Netzwerk / Telemetrie | eigene Richtlinie | **keine** |

Ohne Zähler meldet `summary()` Nichtverfügbarkeit, während Budget-Ledger und Gate weiter funktionieren.

## Host-Service `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// Bei Überschreitung: { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` prüft zuerst `ctx.costMeter` (überspringt sich selbst) und projiziert `today`, `month`, `total`, `budgetUsed` aus `getState()`; wirft nie Ausnahmen und liefert `{ available: false, reason }`.
- Budgets werden per `(scope, period)` gespeichert (`scope`: exakt oder `global`/`*`; `period`: `session`/`day`/`month`/`total`). `check()` prüft alle zutreffenden Budgets strikt und liefert `E_LIMIT` bei Überschreitung; ungültige Eingaben werfen `E_INVALID_ARGUMENT`.
- Standardmäßig im Speicher; mit `{ stateFile }` atomare JSON-Persistenz (Version `1`). Beschädigter Zustand scheitert beim Mounten fail-closed mit `E_STATE`.

## Agenten-Werkzeuge

- `cost_summary` — keine Argumente; liefert `summary()`.
- `cost_budget_set` — `limitUsd` erforderlich; `scope`, `period` optional.
- `cost_budget_check` — `estimatedUsd` erforderlich; `scope`, `spentUsd`, `period` optional; bei Überschreitung `{ allowed: false, code: 'E_LIMIT' }`.

## Tests

```sh
cd packages/cost
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst an **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
