# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Una familia de **primitivas de nivel de SO para DeepSeek Harness**: 11 módulos centrales (Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 5 módulos opcionales (Help, Context, Cost, Backup, Notify), además de un contrato delgado, un shell de UI opcional, una CLI de catálogo y un kit de solo dependencias.

Los módulos se mantienen pequeños e independientes: un servicio Host, ≤6 herramientas de agente, cero dependencias en tiempo de ejecución, semver independiente y sin importaciones entre módulos. El contrato (`dsh-os-contract`) y el shell opcional son las únicas capas compartidas; el kit no contiene código de negocio.

> **Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Estos son paquetes comunitarios independientes, publicados bajo licencia MIT.

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os hero" width="720">
</p>

![Flujo de estructura de dsh-os](docs/assets/dsh-os-flow-v5-light.svg)

![Demo de dsh-os](docs/assets/dsh-os-demo.gif)

[![Tarjeta de terminal: dsh-check imprime "Check REGRESSION" y sale con 1](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**Ejecutable en 10 minutos:** [`examples/os-kit`](examples/os-kit/README.md) incluye dos demos sin dependencias — Allow + Act + Snip (denegar → Grant de 30 minutos → permitir → revocar → denegar) y la puerta de regresión Check. `node examples/os-kit/demo.mjs` solo requiere Node 22+; no se instala ni publica nada.

**Documentación:** [Inicio rápido](docs/quickstart.md) ·
[Manual de IA](docs/ai-handbook.md) ·
[Evaluación con modelos reales](docs/eval-real.md) (10 escenarios, 19/20) ·
[Puente de aprobación web](docs/presets/web-approval.md) ·
[Arquitectura 0.3](docs/architecture-0.3.md) ·
[Tarjetas de capacidades de IA](docs/ai-capability-cards.md) ·
[Plan de validación](docs/validation/PLAN.md) ·
[Estado de validación](docs/validation/STATUS.md) ·
[Prueba de humo local (0.2.0)](docs/validation/SMOKE.md) ·
[Recetas](docs/recipes/) (puerta de CI, escrituras de agente, portapapeles) ·
[Solución de problemas](docs/troubleshooting.md).

## Paquetes

| Producto | Paquete | Estado | Diseño |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0 (prueba de una aprobación) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0 (grants de un solo uso) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0 (captura + taint) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0 (runner + envelope) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0 (payload + taint) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0 (trace + taint) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0 (memento + verificación de refs) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0 (adaptadores macOS/Windows) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0 (entrega controlada por Grant) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 opcional | diagnóstico de instalación / primera ejecución |
| **Context** | `dsh-scene` | 0.1.0 opcional | protocolo de proveedor de contexto |
| **Cost** | `dsh-price` | 0.1.0 opcional | adaptador para `dsh-cost-meter` |
| **Backup** | `dsh-timecapsule` | 0.2.0 opcional | plan de instantáneas / restauración con lista blanca |
| **Notify** | `dsh-buzz` | 0.1.0 opcional | registro de canales / enrutador de atención |
| **Shell** | `dsh-os-shell` | 0.4.0 opcional | aprobaciones/actividad seguras contra inyección |
| **CLI** | `dsh-os-cli` | 0.2.0 herramienta | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 biblioteca | protocolos de result/error/handle |
| **Kit** | `dsh-os-kit` | 0.10.0 metapaquete | instala los 6 módulos más recientes |
| **Kernel** | `dsh-os-kernel` | 0.6.0 núcleo | puente limpio de una aprobación |
| **MCP** | `dsh-os-mcp` | 0.2.0 herramienta | solo lectura por defecto + ruta de aprobación de escritura |
| **A2A** | `dsh-os-a2a` | 0.1.0 herramienta | prototipo de tarjeta de agente + protocolo de tareas |

**Todos los paquetes no tienen scope (unscoped).** Cuando el nombre exacto sin scope ya estaba ocupado o bloqueado por la regla de similitud de nombres de npm, el paquete utiliza un nombre sin scope cercano: **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**. Los nombres de producto siguen siendo Check/Root/Trace/Context/Cost/Backup/Notify.

## Instalación

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## Estructura del repositorio

```
packages/    un paquete npm por cada primitiva
examples/    demos ejecutables sin dependencias
docs/        notas de diseño y el contrato de implementación
scripts/     utilidades de scaffolding, pruebas y publicación
```

## Estado

Veintitrés paquetes incluyen un MVP 0.1.x–0.4.x: servicios, herramientas de agente, pruebas y un manifiesto de paquete (bibliotecas/CLI según corresponda). 0.2.0 añadió adaptadores reales; 0.3.0 añade el kernel + flujo de solicitud de permisos + acciones de sistema de archivos de Act + supervisión humana: runner headless de Check, captura de portapapeles de Snip, fuentes agent/fs/webhook de Trigger, proveedores locator/memento de Seek, ventanas macOS/Windows de Stage, adaptador memento de Trace, canales webhook/ntfy/console de Ring y el shell de React. 0.4.0 añade grants de un solo uso o con presupuesto de usos (Allow 0.4), el puente de herramientas heredadas del kernel, aprobación de escritura MCP, ejecuciones más seguras de Check y el `dsh-os-kit` 0.4 de cuatro módulos. `node scripts/test-all.mjs` ejecuta 21 suites; `npm run verify` ejecuta la verificación completa de lanzamiento de cuatro puertas. Consulta las [notas de la versión 0.4](docs/community/release-notes-0.4.md) para ver qué es instalable y qué sigue siendo una limitación conocida.

## Desarrollo

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI y publicación

CI (`.github/workflows/ci.yml`) se ejecuta en una matriz de Node 22 + 24 con caché de npm habilitada, y ejecuta cuatro puertas en orden:

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` ejecuta `npm pack --dry-run --json` para cada `packages/*` y falla si al tarball le falta `package.json`, `index.js`, `cordis.patch.yml`, `README.md` o `LICENSE`.
- `check-versions` falla ante una `version` inválida, un rango `engines.dsh` sin límite superior, un `publishConfig.registry` que no sea npmjs o un campo `dependencies` no vacío.

La misma secuencia, incluidas las pruebas de los paquetes, se ejecuta localmente como `npm run verify`.

Las versiones **nunca se publican automáticamente**. `.github/workflows/release.yml` es únicamente `workflow_dispatch`: recibe una entrada `package` separada por comas (nombres de directorio como `act,allow` o nombres npm como `dsh-act`), ejecuta las mismas puertas en Node 24 y luego empaqueta con `npm pack` solo los paquetes seleccionados y sube los tarballs como artefacto de compilación. La publicación es un paso manual del mantenedor: requiere el secreto de repositorio `NPM_TOKEN` (un token granular de npm con permiso para publicar `dsh-*`), un entorno protegido por aprobación y un `npm publish` explícito de los tarballs revisados. El flujo de trabajo nunca ejecuta `npm publish`.

## Comunidad / Validación

- **Paquete de envío (preparado, no enviado):** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — exactamente una entrada (`dsh-allow`); [preparación de dsh-market](docs/community/dsh-market.md) — a la espera de la fusión en awesome. [launch.md](docs/community/launch.md) se conserva como notas históricas.
- **Notas de la versión 0.4:** [中文 / English](docs/community/release-notes-0.4.md).
- **Validación:** [STATUS](docs/validation/STATUS.md) — **0/10 llamadas con socios de diseño, 0/3 instalaciones externas activas, 0/1 POC de Check** a fecha 2026-11-21; las pruebas de humo del mantenedor están por separado en [SMOKE.md](docs/validation/SMOKE.md). Sin datos inventados.
- **Publicación en Discussions oficiales:** **no publicada** — acción detenida por el usuario. La única ruta activa es awesome → dsh-market.
- **RFCs ascendentes (sugerencias, no requisitos):** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md).
- **Telemetría:** [docs/telemetry.md](docs/telemetry.md) — desactivada por defecto; el entorno de ejecución predeterminado no incluye código de telemetría ni de red.
- **Contribución:** [CONTRIBUTING.md](CONTRIBUTING.md), [plantillas de issues](.github/ISSUE_TEMPLATE/) y la [plantilla de pull request](.github/PULL_REQUEST_TEMPLATE.md).
- **Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios.

## Licencia

MIT.
