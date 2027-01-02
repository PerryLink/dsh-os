# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Núcleo ligero de capacidades para `dsh-os`: protocolo de descriptores, registro, puente de herramientas heredadas, seis verbos `os_*`, puente de permisos Allow, compuerta de contaminación por hash de contenido y diario opcional de idempotencia (versión actual del repositorio: `0.6.1`; versión registrada en npm: `0.6.0`; las versiones no publicadas no son la última de npm).

`dsh-os-kernel` es una capa de enrutamiento y protocolo, no un sistema operativo: no guarda portapapeles, no abre ventanas, no ejecuta comprobaciones ni escribe archivos de negocio. Cada módulo conserva sus propios servicios, almacenamiento y pruebas.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente de código abierto.

## Instalación

```sh
dsh plugin --profile web add dsh-os-kernel
```

Sin dependencias de ejecución, ESM puro, Node.js 22.19+ (o 24.9+).

## Qué gestiona

1. **Protocolo de descriptores**: `validateDescriptor()` / `normalizeDescriptor()` validan y normalizan los descriptores de capacidad (`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler`, etc.).
2. **Registro y `KernelService`**: `register`, `list`, `search`, `resolve`, `invoke`, entradas diferidas, `E_CONFLICT` en colisiones, 9 clases de error `E_*`, además de `refreshLegacy({ scope })` y `stats()`.
3. **Seis verbos de pasarela**: `os_find` (tarjetas de capacidad), `os_do` (ejecución `os.result/v1`), `os_request` (solicita `cap:<id>` o `cap:<id>:tainted` en `ctx.allow`), `os_observe` (actualiza y cachea un permiso de un solo uso), `os_help` (pasos y riesgos) y `os_status` (módulos, conteos `legacy`/`capabilities` y estado).

## Puente de permisos y compuerta de contaminación por hash

- **Puente Allow**: `cap:<descriptor.id>` (p. ej. `cap:act.fs.write`) conecta `os_request` → `os_observe` (consumo único en caché por `subject + id + huella de args`, sin almacenar argumentos) → `os_do`.
- **Compuerta de contaminación por hash**: calcula SHA-256 del texto devuelto por `snip_get`, `seek_resolve`, `trigger_runs` y resultados con `taintToken` (registro en proceso limitado a 256 hashes, sin texto plano en registros). Escribir un hash registrado mediante `act.fs.write` exige el Grant base más `cap:act.fs.write:tainted` o un `taintToken` vigente de un solo uso (5 min); de lo contrario `os_do` devuelve `E_DENIED` (`subcode: "grant_required"`). Solo cubre reutilización exacta de texto y no sustituye un sandbox.

## Diario de idempotencia y montaje solo pasarela

- **Diario de idempotencia**: `os_do` reutiliza `idempotencyKey` en memoria; al definir `stateFile`, persiste atómicamente hasta 500 entradas `{ argsHash, result }` con modo `0600` (sin guardar argumentos; argumentos distintos con la misma clave devuelven `E_CONFLICT`).
- **Montaje solo pasarela**: `gatewayOnly: true` en un montaje acotado (preset de agente o `agent.ctx`) oculta herramientas distintas de `os_*` mediante `ctx.tools.restrict`, manteniendo enumerables las `legacy.<tool>` desde la vista global (un montaje global falla cerrado). Los hosts antiguos pueden pasar `legacyTools` explícitamente.

## Montaje y puente de herramientas heredadas

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // opcional: activado de forma diferida por os_find / os_status
```

`refreshLegacy({ scope })` omite `os_*`, adapta las demás herramientas con `fromTool()` como `legacy.<tool>` (los descriptores y alias propios siempre prevalecen) y normaliza las salidas a `os.result/v1`.

## Límites

- **Núcleo delgado**: sin módulos de negocio ni red; la única persistencia opcional es `stateFile`.
- **Módulos independientes**: el núcleo nunca importa módulos y estos funcionan sin él.
- **Sobre autónomo**: cero dependencias de ejecución; `lib/envelope.js` refleja localmente `os.result/v1`.

## Pruebas

```sh
cd packages/kernel
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x y contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
