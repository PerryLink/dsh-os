# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> SLA de aprobaciones, acuse, escalado y recibos de auditoría inmutables para DeepSeek Harness con envío opcional por webhook/ntfy controlado por Grant de Allow (versión actual del repositorio: `0.4.2`; versión registrada en npm: `0.4.1`; las versiones no publicadas no son la última de npm).

**Ring es un registro de SLA de aprobaciones, no una app de notificaciones ni una vía de aprobación remota.** Por defecto funciona completamente sin conexión: sin canales activos, sin URL ni sockets, registrando recibos locales inmutables. `ack` no aprueba, `ring_notify` solo alerta y la decisión final proviene siempre de la interfaz Web/host.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente de código abierto.

## Instalación

```sh
dsh plugin --profile web add dsh-ring
```

Cero dependencias de ejecución, ESM puro, Node.js 22.19+ (o 24.9+).

## Servicio de host `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. El host emite el Grant de salida (Ring nunca emite Grants)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Habilitación explícita de canales (sin I/O de red al configurar)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

Expone `raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get` y `receipts`.

## Canales de notificación y salida controlada por Grant

- **Sin conexión por defecto**: el registro inicia vacío; se habilita explícitamente mediante `channels` en la configuración del plugin o `configureChannels({ webhook?, ntfy?, console? })`. `webhook` admite HMAC `X-Ring-Signature: sha256=<hex>` y tiempo límite de 5 s; `ntfy` usa por defecto `https://ntfy.sh`; `console` escribe solo en stdout. Las cargas omiten motivos, argumentos, rutas, secretos y devoluciones de aprobación.
- **Salida controlada por Grant**: verifica `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })` antes de enviar. `requireGrant` es `true` por defecto (`false` solo para pruebas/migración). `tick()` automático usa el `subject` configurado y escribe un recibo `blocked` si falta autorización; `notify()`/`ring_notify` rechazan `subject` ausente con `E_INVALID_ARGUMENT` y falta de Grant con `E_DENIED` (`subcode: 'grant_required'`) sin escribir recibo.

## Estados SLA y recibos inmutables

- **Cadena por defecto**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, expiración a 60 min (`expired`). Los casos con `ack` detienen el escalado; los expirados solo reabren con `escalate(id, { to })` (decisiones marcadas `late`); cada `tick` emite como máximo un escalado del nivel vencido más alto.
- **Recibos inmutables**: `kind` incluye `delivery`, `blocked`, `escalation`, `ack`, `decision` y `expiry` con `dedupeKey` estable (`<caseId>:t<level>:<channel>`), almacenados congelados y devueltos como copias defensivas.

## Herramientas de agente

| Herramienta | Argumentos |
| --- | --- |
| `ring_raise` | `source`, opcional `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, opcional `to` |
| `ring_list` | opcional `status` |
| `ring_receipts` | `id` |
| `ring_channels` | ninguno |
| `ring_notify` | `id`, opcional `channel` (reenvía estrictamente `exec.subject`) |
| `ring_tick` | opcional `at` (epoch ms) |

Intencionalmente no existe `ring_resolve` para el modelo; solo el humano/host registra la decisión final.

## Errores

| Código | Significado |
| --- | --- |
| `E_STATE` | Transición ilegal (p. ej. `ack`/`resolve` sobre caso cerrado o expirado) |
| `E_NOT_FOUND` | `id` de caso desconocido |
| `E_INPUT` | Argumento, riesgo, estado, marca temporal, destino o canal inválido |
| `E_INVALID_ARGUMENT` | `notify()`/`ring_notify` sin `subject` con `requireGrant` activo |
| `E_DENIED` | Sin Grant activo `ring:notify` (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | `ttlMs` inválido o cadena de escalado inválida/duplicada |
| `E_UNAVAILABLE` | Canal no configurado, fallo de envío o tiempo agotado |

## Alcance

- Sin persistencia, telemetría, servidor web entrante, aprobación remota ni red automática; el límite por defecto es de 5 s y un fallo nunca se convierte en decisión de aprobación.

## Pruebas y licencia

```sh
cd packages/ring
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x y contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
