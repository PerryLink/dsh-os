# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Concesiones de capacidades revocables (Grants) y centro de permisos auditable para DeepSeek Harness (versión actual del repositorio: `0.4.1`; versión registrada publicada: `0.4.0` — las versiones no publicadas no se presentan como la última versión de npm).

`dsh-allow` expone el punto de conexión `ctx.allow` y herramientas de modelo (`request`/`wait`/`list`/`check`), en memoria por defecto con persistencia JSON atómica opcional (`fsync`). Las aprobaciones siguen un protocolo en dos pasos: el modelo solo puede crear una `Request` pendiente, únicamente un humano decide con `approve`/`deny`, y la aprobación emite en la misma escritura atómica un `Grant` con presupuesto de usos (1 por defecto, consumido atómicamente antes de ejecutar la acción).

> **Es un plano de control, no un sandbox. La autorización fuera de turno recae en los Grants.** No impide que código del mismo proceso omita la verificación ni reemplaza los avisos de DSH ni el sandbox del sistema operativo.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete independiente de código abierto de la comunidad.

## Instalación

```sh
dsh plugin --profile web add dsh-allow
```

Cero dependencias en tiempo de ejecución, sin compilación, Node.js 22+.

## Conexión del host y API de servicio

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| Método | Resultado |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | `Request` pendiente (`maxUses` en `1..100`; campos privilegiados fallan con `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }` vinculado a `requestHash` en una escritura atómica; solo puede estrechar alcance/presupuesto |
| `deny({ id, by, reason })` | `{ request }`; terminal e idempotente |
| `requests({ status?, subject? })` | `Request[]` filtradas por `status`/`subject` exactos |
| `wait(id, { timeoutMs?, subject? })` | Consulta periódica de `Request` (5s por defecto, 25s máx.) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | Emisión directa heredada de administrador |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`; consume 1 uso al permitir |
| `revoke(id, { subject }?)` | Revoca un `Grant` (idempotente) |
| `list(filter?)` | `Grant[]` filtrados |
| `audit(limit = 100)` / `auditStats()` | Eventos de auditoría retenidos (máx. 200 checks, 2000 totales) y contadores |

Los alcances admiten `*`, comodines de prefijo (`repo:*`), coincidencias exactas (`repo:src`) y arreglos. TTL por defecto: 24 h para Grants (30 días máx.) y 10 min para Requests (30 min máx.).

## Herramientas del agente

Superficie por defecto: `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (el modelo no puede emitir ni aprobar Grants). Las herramientas de administración (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) solo se registran si se configura explícitamente `exposeAdminTools: true`.

- `allow_check` — comprueba `subject`/`capability`/`scope`, consume 1 uso y devuelve `remainingUses`.
- `allow_request` — crea una `Request` pendiente (`maxUses` por defecto 1, máx. 100).
- `allow_wait` — consulta el estado de una solicitud (5s por defecto, 25s máx.).
- `allow_requests` — lista solo las solicitudes pendientes del `subject` indicado.

## Persistencia

En memoria por defecto. Configure `config.stateFile` para persistir Grants, Requests, contadores y auditoría mediante archivo temporal modo `0600` + `fsync` + `rename` atómico (esquema versión `2`, compatible con `dsh-os approvals` CLI). Un estado dañado falla cerrado con `E_STATE`.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## Modelo de seguridad

- **Fail closed**: estados desconocidos, expirados, revocados, agotados o corruptos nunca autorizan; los fallos de escritura revierten el contador en memoria.
- **Sin autoaprobación del modelo**: las herramientas por defecto no pueden aprobar ni emitir Grants.
- **Vinculación y consumo atómico**: `approve` verifica `requestHash` y asigna 1 uso por defecto para evitar repeticiones.
- **Prioridad de denegación y sin secretos**: no anula denegaciones de DSH; no guarde credenciales en `evidence`.

## Pruebas

```sh
cd packages/allow
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
