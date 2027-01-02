# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Tejido en memoria de disparadores de eventos a acciones con deduplicación, DSL de condiciones, tiempos de enfriamiento y fuentes `agent` / `fs` / `webhook` para DeepSeek Harness (versión actual del repositorio: `0.4.2`; versión registrada en npm: `0.4.1`; las versiones no publicadas del repositorio no son la última en npm).

**Trigger enruta eventos hacia acciones mediante `ctx.triggers` y siete herramientas `trigger_*`, con entrega al menos una vez con deduplicación, `cooldownMs` por disparador, proyecciones de carga redactadas limitadas a 2 KiB y propagación de contaminación desde las fuentes.**

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio del host `ctx.triggers` y semántica de ejecución

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- Solo en memoria; ofrece entrega al menos una vez con deduplicación, DSL de condiciones y `cooldownMs` por disparador.
- `runs()` guarda una proyección redactada de `payload` acotada a 2 KiB junto con un `path` de visualización.

## Fuentes de eventos integradas

- **`agent`**: suscrito a `session/event`, `agent/error` y `agent/status`.
- **`fs`**: diferencia de instantáneas no recursiva sobre `ctx.fs.watch` con `debounceMs: 300`.
- **`webhook`**: monta `POST /os-trigger/<token>` en `ctx.webServer`, solo loopback salvo `allowNonLoopback: true`, limitado por `maxBodyBytes: 262144` y `replayWindowMs: 300000`, con firma HMAC `x-dsh-trigger-signature-256` opcional vía `secretEnv`.

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `trigger_register` | Registrar un disparador con filtro de evento, DSL de condiciones y `cooldownMs` |
| `trigger_list` | Listar disparadores registrados |
| `trigger_fire` | Disparar manualmente un evento (sin contaminación) |
| `trigger_runs` | Consultar ejecuciones recientes y proyecciones redactadas de 2 KiB |
| `trigger_sources` | Listar el estado de las fuentes `agent` / `fs` / `webhook` |
| `trigger_source_start` | Iniciar una fuente de eventos |
| `trigger_source_stop` | Detener una fuente de eventos |

## Seguridad y propagación de contaminación

- Las ejecuciones impulsadas por fuentes llevan `tainted: true` y `taintSource` tanto en la fila de ejecución como en la proyección de carga; solo `trigger_fire` manual queda sin contaminación.
- `webhook` acepta por defecto solo loopback y protege el ingreso con verificación HMAC y ventana antirrepetición `replayWindowMs`.

## Pruebas y licencia

```sh
cd packages/trigger
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
