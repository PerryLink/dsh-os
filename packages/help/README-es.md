# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Diagnóstico de instalación de solo lectura y asistente de primer uso para la familia de módulos `dsh-os` (versión actual del repositorio: `0.1.1`; versión registrada en npm: `0.1.0`; las versiones no publicadas no son la última de npm).

`dsh-help` ofrece el servicio de host `ctx.help` y tres herramientas de agente de solo lectura. Inspecciona el contexto Cordis actual y devuelve hallazgos y planes ordenados de comandos, **sin instalar paquetes, lanzar procesos, escribir archivos ni acceder a la red**.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente de código abierto.

## Instalación

```sh
dsh plugin --profile web add dsh-help
```

Sin dependencias de ejecución, sin paso de compilación, Node.js 22.19+ (o 24.9+).

## Servicio de host `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // llama a ctx.provide('help', service)
// o consumir el servicio:
const help = ctx.get('help')
```

`apply(ctx)` devuelve el servicio y registra las herramientas si `ctx.tools` está disponible; también funciona de forma independiente sin registro de herramientas.

| Método | Resultado |
| --- | --- |
| `doctor()` | Versiones de Node y DSH (lee `ctx.get('dshVersion')` y luego `process.env.DSH_VERSION`), estado de los 11 módulos `dsh-os` y comandos sugeridos. |
| `firstRun()` | Inicio rápido de cinco pasos, cada uno con su comando. |
| `installPlan(modules)` | Pasos `dsh plugin --profile web add ...` ordenados por dependencias para nombres de paquete, producto o servicio. |

## Herramientas de agente

| Herramienta | Parámetros | Devuelve |
| --- | --- | --- |
| `help_doctor` | ninguno | Informe de salud, módulos faltantes y sugerencias (`ok: true` solo si Node es compatible y no falta ningún módulo). |
| `help_first_run` | ninguno | Cinco pasos de inicio rápido (instalar Check, generar ejecución, comparar, instalar Allow/Act, volcar configuración). |
| `help_install_plan` | `modules: string[]` | Comandos deduplicados y ordenados por dependencia (`executes: false`; arreglo vacío devuelve plan vacío; nombres desconocidos lanzan `E_INVALID_ARGUMENT`). |

Las tres herramientas son de solo lectura y devuelven JSON sin pérdidas. `help_install_plan` coloca `Check` primero y `Allow` antes de `Act`.

## Límites

- **Sin instalación**: solo imprime comandos; no lanza procesos y siempre devuelve `executes: false`.
- **Sin red**: no contacta registros, mercados ni comprobaciones de actualización.
- **Sin escritura de datos**: no modifica perfiles, credenciales, sesiones ni archivos; solo lee `ctx` y `DSH_VERSION`.
- **Sin estado oculto**: cada llamada recalcula desde el contexto actual.

## Pruebas

```sh
cd packages/help
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x y contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
