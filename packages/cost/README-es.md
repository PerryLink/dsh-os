# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Adaptador de costos opcional para DeepSeek Harness: paso a través de medidor, libro local de presupuestos en USD y compuerta previa (versión actual del repositorio: `0.1.1`; versión registrada publicada: `0.1.0` — las versiones no publicadas no se presentan como la última versión de npm).

**Este módulo es un adaptador, no un medidor.** Úselo con `dsh-cost-meter` para resúmenes de gasto; `dsh-price` (nombre de producto **Cost**) solo gestiona presupuestos locales en USD y la compuerta previa — **nunca cuenta tokens, calcula precios, guarda historial de gasto ni realiza peticiones de red**.

> `dsh-cost` en npm pertenece a otro proyecto; este módulo se publica como `dsh-price`.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete independiente de código abierto de la comunidad.

## Instalación

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

Cero dependencias en tiempo de ejecución, sin compilación, Node.js 22.19+ (o 24.9+).

## Qué es y qué no es

| Capacidad | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| Conteo de tokens, precios y libro de gasto | sí | **no** |
| Lectura de medidor instalado | — | sí (`ctx.costMeter` / `ctx.cost`) |
| Libro local de presupuestos en USD | opcional integrado | **sí** (`ctx.cost`) |
| Compuerta previa de presupuesto (`E_LIMIT`) | — | **sí** |
| Red / telemetría | política propia | **ninguna** |

Sin medidor instalado, `summary()` indica indisponibilidad mientras el libro de presupuestos y la compuerta siguen funcionando.

## Servicio de host `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// Si supera el límite devuelve { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` consulta primero `ctx.costMeter` (omitiéndose a sí mismo) y proyecta `today`, `month`, `total` y `budgetUsed` desde `getState()`; nunca lanza excepciones y devuelve `{ available: false, reason }`.
- Los presupuestos se indexan por `(scope, period)` (`scope`: exacto o `global`/`*`; `period`: `session`/`day`/`month`/`total`). `check()` evalúa estrictamente todos los presupuestos aplicables devolviendo `E_LIMIT` si excede; entradas inválidas lanzan `E_INVALID_ARGUMENT`.
- En memoria por defecto; pase `{ stateFile }` para persistencia JSON atómica (versión `1`). Un archivo dañado falla cerrado con `E_STATE` al montar.

## Herramientas del agente

- `cost_summary` — sin argumentos; devuelve `summary()`.
- `cost_budget_set` — `limitUsd` obligatorio; `scope`, `period` opcionales.
- `cost_budget_check` — `estimatedUsd` obligatorio; `scope`, `spentUsd`, `period` opcionales; sobre el límite devuelve `{ allowed: false, code: 'E_LIMIT' }`.

## Pruebas

```sh
cd packages/cost
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
