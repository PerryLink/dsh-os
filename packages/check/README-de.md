# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Upgrade-Regressions-Canary für DeepSeek Harness (aktuelle Repository-Version: `0.4.2`; veröffentlichter Registereintrag: `0.4.1` — unveröffentlichte Versionen werden nicht als neueste npm-Version bezeichnet).

`dsh-canary` (Produktname **Check**) ist ein **Upgrade-Canary, kein Update-Checker**: Es vergleicht gepaarte Basis- und Kandidatenläufe über vier Dimensionen (`result`, `trajectory`, `cost`, `approvals`) und lässt CI nur bei echten Regressionen fehlschlagen. `check_compare` behält `dsh.check.diff/v1` bei und ergänzt einen `os.result/v1`-Umschlag; `dsh-check run` führt pro Aufgabe `dsh --profile headless --json` aus (benötigt DSH-Checkout/CLI und Modellschlüssel; `check_run` erfordert Allow Grant, Budget und Audit).

**Nicht mit DeepSeek verbunden.** DeepSeek und DeepSeek Harness sind Marken ihrer jeweiligen Eigentümer. Dies ist ein unabhängiges Community-Open-Source-Paket.

## Installation

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Als Cordis-Plugin:

```sh
dsh plugin --profile web add dsh-canary
```

Erfordert Node.js 22.19+ (oder 24.9+). Keine Laufzeitabhängigkeiten.

## CLI & Runner

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

Exit-Codes: `0` für `pass`/`warning` oder alle Aufgaben erfolgreich; `1` für `regression` oder fehlgeschlagene Aufgabe; `2` für Nutzungs-/Eingabefehler (z. B. fehlendes `--dsh-bin`).

Programmatische Nutzung:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

Timeouts verwaltet der Runner (`SIGINT`, nach 5 s `SIGKILL`). stdout ist auf 2 MiB und stderr auf 64 KiB begrenzt.

## Sicherheitsstandards

- **Grant zuerst**: `check_run` verlangt einen Allow Grant für `check:run` (oder `act:invoke:check.run`); fehlt er, scheitert der Aufruf fail-closed mit `E_DENIED`.
- **Budgetgrenzen**: `maxRunsPerHour` (Standard 10) und bei konfiguriertem `costMeter` `maxCostUsd` (Standard 5); bei Überschreitung `E_LIMIT`.
- **Bereinigte Umgebung & Binary-Pinning**: Nur `PATH`, `HOME`, `DSH_*`, `NODE_*` werden vererbt (`NODE_OPTIONS` und Host-API-Keys entfallen); `allowedDshBins` fixiert `dshBin`.
- **Audit**: Speichert Metadaten in `ctx.check.audit()` (letzte 200 Einträge), niemals Prompts.

## Vergleichsregeln & JSON-Bericht

| Dimension | Änderung | Urteil |
| --- | --- | --- |
| result | Jede tiefe Abweichung oder fehlende Aufgabe | **regression** |
| trajectory | `errors` steigt | **regression** |
| trajectory | `steps` oder `toolCalls` steigt **> 20 %** | warning |
| cost | `usd` steigt **> 25 %** | warning |
| approvals | `asked` oder `rejected` steigt | warning |

Schwellenwerte sind strikt (genau +20 % / +25 % ist keine Warnung). Warnungen liefern Exit-Code `0`; nicht-flaky Regressionen `1`. `--json` gibt `dsh.check.diff/v1` aus.

## Cordis-Plugin & Agenten-Werkzeuge

Wird über `cordis.patch.yml` gemountet und stellt `ctx.check` (`compare`, `run`, `audit`) bereit:

- `check_compare` — nimmt `old`, `new` und optional `allowFlaky` an, liefert `dsh.check.diff/v1` plus `os.result/v1`-Umschlag.
- `check_run` — wird nur bei gesetztem `dshBin` oder injiziertem `runner` registriert und über Grant, Budget und Audit abgesichert.

## Tests

```sh
cd packages/check
node --test
```

## Lizenz

MIT.

## DSH-Kompatibilität

- Angepasst an **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x Lebenszyklus und Plugin-Vertrag, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`).
