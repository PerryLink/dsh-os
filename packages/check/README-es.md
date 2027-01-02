# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Detector canario de regresiones de actualización para DeepSeek Harness (versión actual del repositorio: `0.4.2`; versión registrada publicada: `0.4.1` — las versiones no publicadas no se presentan como la última versión de npm).

`dsh-canary` (nombre de producto **Check**) es un **canario de actualización, no un comprobador de versiones**: compara dos ejecuciones emparejadas (línea base vs. candidata) en cuatro dimensiones (`result`, `trajectory`, `cost` y `approvals`) y hace fallar CI únicamente ante regresiones reales. `check_compare` mantiene `dsh.check.diff/v1` y añade un sobre `os.result/v1`; `dsh-check run` ejecuta `dsh --profile headless --json` por tarea (el ejecutor real requiere DSH checkout/CLI y clave de modelo; `check_run` requiere Allow Grant, presupuesto y auditoría).

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete independiente de código abierto de la comunidad.

## Instalación

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Como plugin de Cordis:

```sh
dsh plugin --profile web add dsh-canary
```

Requiere Node.js 22.19+ (o 24.9+). Cero dependencias en tiempo de ejecución.

## CLI y ejecutor (Runner)

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

Códigos de salida: `0` para `pass`/`warning` o éxito total; `1` para `regression` o fallo de tarea; `2` para error de uso/entrada (como faltar `--dsh-bin`).

Uso programático:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

El ejecutor controla el tiempo límite (`SIGINT` y `SIGKILL` tras 5 s de gracia). stdout tiene un límite de 2 MiB y stderr de 64 KiB.

## Valores de seguridad por defecto

- **Grant obligatorio**: `check_run` exige un Allow Grant para `check:run` (o `act:invoke:check.run`); si falta, falla cerrado con `E_DENIED`.
- **Límites de presupuesto**: `maxRunsPerHour` (10 por defecto) y, con `costMeter`, `maxCostUsd` (5 por defecto); al agotarse devuelve `E_LIMIT`.
- **Entorno saneado y binario fijado**: solo hereda `PATH`, `HOME`, `DSH_*` y `NODE_*` (descarta `NODE_OPTIONS` y claves API del host); `allowedDshBins` fija `dshBin`.
- **Auditoría**: registra metadatos en `ctx.check.audit()` (últimas 200 entradas) sin guardar nunca prompts.

## Reglas de comparación e informe JSON

| Dimensión | Cambio | Veredicto |
| --- | --- | --- |
| result | Cualquier diferencia profunda o tarea ausente | **regression** |
| trajectory | Aumenta `errors` | **regression** |
| trajectory | `steps` o `toolCalls` sube **> 20%** | warning |
| cost | `usd` sube **> 25%** | warning |
| approvals | Aumenta `asked` o `rejected` | warning |

Los umbrales son estrictos (+20% / +25% exactos no avisan). Las advertencias mantienen código `0`; una regresión no flaky sale con `1`. `--json` emite `dsh.check.diff/v1`.

## Plugin Cordis y herramientas del agente

Montado mediante `cordis.patch.yml` proporcionando `ctx.check` (`compare`, `run`, `audit`):

- `check_compare` — recibe `old`, `new` y `allowFlaky` opcional, devolviendo `dsh.check.diff/v1` y sobre `os.result/v1`.
- `check_run` — se registra solo si se configura `dshBin` o un `runner` inyectado, bajo Grant, presupuesto y auditoría.

## Pruebas

```sh
cd packages/check
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`).
