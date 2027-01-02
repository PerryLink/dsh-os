# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Shell de interfaz web lateral opcional, registro de vistas y puente HTTP JSON solo para el propietario en DeepSeek Harness (versión actual del repositorio: `0.4.1`; versión registrada en npm: `0.4.0`; las versiones no publicadas del repositorio no son la última en npm).

**OS Shell ofrece un registro de vistas `ctx.osShell`, un paquete cliente React escrito a mano (`ui/client.js`, `dsh.client.platform: "web"`, sin paso de compilación) y un puente HTTP JSON exclusivo del propietario.** Su panel lateral **OS** reúne Approvals, Activity, Act, Snip y Check en un solo lugar.

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+); el host proporciona React para el cliente.

## Servicio del host `ctx.osShell` y vistas laterales

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

El panel lateral **OS** incluye cinco pestañas:

- **Approvals**: conectado a `allow.requests` para revisar solicitudes de autorización pendientes.
- **Activity**: muestra el flujo de auditoría combinado de Allow y Act.
- **Act**: invoca acciones controladas bajo el sujeto fijo `ui:os-shell`.
- **Snip**: busca entradas en el registro del portapapeles.
- **Check**: inspecciona el último resultado de diagnóstico.

## Puente HTTP exclusivo del propietario

Monta rutas JSON exclusivas del propietario en `ctx.webServer` con `cache-control: no-store`:

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `os_shell_views` | Listar las vistas registradas en OS Shell |
| `os_shell_open` | Solicitar la apertura de una vista registrada |
| `os_shell_close` | Solicitar el cierre de una vista abierta |

## Seguridad y limitaciones

- Solo en memoria; nunca emite concesiones ni aprueba solicitudes automáticamente.
- Approvals exige un identificador humano `by` y rechaza prefijos `agent:`, `session:`, `tool:`, `plugin:`, `ui:` así como la autoaprobación.
- Las invocaciones de Act desde la interfaz se ejecutan con el sujeto fijo `ui:os-shell` y siguen sujetas a las compuertas de autorización existentes.

## Pruebas y licencia

```sh
cd packages/shell
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
