# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Protocolo de topología de pantallas, ventanas y espacios con zonas relativas, intención reversible y adaptadores nativos opcionales para DeepSeek Harness (versión actual del repositorio: `0.2.1`; versión registrada en npm: `0.2.0`; las versiones no publicadas del repositorio no son la última en npm).

**Stage gestiona la topología de pantallas y ventanas mediante `ctx.stage` y ocho herramientas `stage_*`, con coordenadas de zona `0..1` relativas a `workArea`, intenciones reversibles protegidas por `topologyHash` y adaptadores nativos experimentales opcionales (`mock` por defecto).**

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio del host `ctx.stage` y diseños por zonas

```js
apply(ctx, { adapter: 'mock' }) // o 'macos' / 'windows'
const stage = ctx.get('stage')
```

- Define zonas relativas `0..1` sobre el `workArea` de cada pantalla para mantener planes independientes de la resolución.
- Registra cada aplicación de diseño como intención reversible validada con `topologyHash`, rechazando cambios desactualizados con `stale_topology`.

## Adaptadores nativos experimentales opcionales

- **`mock`** (por defecto): adaptador determinista en memoria para planificación y pruebas.
- **`macos`**: adaptador JXA/AX que requiere permisos de Accesibilidad y Automatización (no requiere Grabación de pantalla).
- **`windows`**: adaptador PowerShell `Add-Type` P/Invoke con DPI PMv2 y bordes visibles DWM.
- **Linux / Wayland**: no soportado actualmente.

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `stage_topology` | Leer la topología planificada actual de pantallas y ventanas |
| `stage_layout_set` | Definir o actualizar un diseño de zonas relativo con nombre |
| `stage_layout_apply` | Aplicar un diseño verificado con `topologyHash` y registrar intención reversible |
| `stage_layout_list` | Listar diseños guardados |
| `stage_undo` | Deshacer el último cambio de diseño |
| `stage_live_topology` | Observar la topología real de ventanas mediante el adaptador nativo |
| `stage_live_move` | Mover un ID de ventana observado explícitamente |
| `stage_live_resize` | Redimensionar un ID de ventana observado explícitamente |

## Seguridad y limitaciones

- Solo acepta IDs de ventana observados explícitamente (rechaza `all`, `*` e IDs no observados) y nunca lee títulos de ventanas.
- Los adaptadores nativos ejecutan scripts fijos con `shell: false`, validan lectura antes de escritura (`expect`) y aplican tiempos límite de 5 s en macOS y 8 s en Windows.

## Pruebas y licencia

```sh
cd packages/stage
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
