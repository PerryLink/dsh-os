# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro de canales y libro de entregas local para notificaciones en DeepSeek Harness (versión actual del repositorio: `0.1.2`; versión registrada en npm: `0.1.1`; las versiones no publicadas no son la última de npm).

**Solo enrutamiento y registro local: no implementa canales reales y nada sale del proceso.** `ctx.notify` gestiona canales registrados, enruta `send()` y registra cada intento. Como `dsh-notify` ya está ocupado en npm por otro proyecto, este módulo se publica como `dsh-buzz` con el nombre de producto **Notify**.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente de código abierto.

## Instalación

```sh
dsh plugin --profile web add dsh-buzz
```

Cero dependencias de ejecución, ESM puro, Node.js 22.19+ (o 24.9+).

## Servicio de host `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // El transporte lo aporta un adaptador externo; no se incluyen canales reales
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // más recientes primero
ctx.notify.clear()
```

| Método | Propósito |
| --- | --- |
| `registerChannel({ name, send })` | Registra un adaptador y devuelve `{ name }`; nombres duplicados lanzan `E_CONFLICT`. |
| `channels()` | Nombres de canales registrados en orden de registro. |
| `send({ channel, title, body?, priority?, dedupeKey? })` | Enruta una notificación y devuelve `{ delivery, deduped }`; `priority` es `low`/`normal`/`high`/`urgent` (por defecto `normal`); un canal desconocido rechaza con `E_UNAVAILABLE` sin escribir. |
| `history(limit = 50)` | Registros de entrega más recientes primero (1–1000). |
| `clear()` | Vacía el registro y la memoria de deduplicación devolviendo `{ cleared }`; los canales siguen registrados. |

Cada registro es `{ id, channel, ok, error, at }`, congelado y devuelto como copia. **Un fallo del adaptador se registra sin lanzar excepción**; solo rechazan errores de enrutamiento o entrada.

## Deduplicación y configuración

- **Idempotencia global `dedupeKey`**: dentro de la ventana por defecto de 5 minutos, una clave se entrega una vez entre todos los canales; las repeticiones devuelven el `delivery` original con `deduped: true` sin invocar al adaptador. Un intento fallido también consume la clave; `clear()` reinicia el estado (solo en proceso).
- **Configuración del plugin**: `dedupeWindowMs` (ms positivos) y `now` (reloj para pruebas).

## Herramientas de agente

| Herramienta | Argumentos | Devuelve |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, opcional `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | ninguno | `{ channels }` |
| `notify_history` | opcional `limit` | `{ history }` |

## Errores

| Código | Significado |
| --- | --- |
| `E_UNAVAILABLE` | El canal solicitado no está registrado |
| `E_CONFLICT` | El nombre del canal ya está registrado |
| `E_INVALID_ARGUMENT` | Configuración, canal, título, cuerpo, prioridad, clave o límite inválidos |

## Alcance

- Enrutador y registro local puro: sin red, persistencia, telemetría ni adaptadores reales incluidos. El registro acredita el intento local, no la aceptación remota.

## Pruebas y licencia

```sh
cd packages/notify
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x y contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
