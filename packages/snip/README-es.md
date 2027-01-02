# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro local-first y buscable del portapapeles con identificadores `clipboard://<id>`, redacción de secretos y captura opcional del SO para DeepSeek Harness (versión actual del repositorio: `0.4.1`; versión registrada en npm: `0.4.0`; las versiones no publicadas del repositorio no son la última en npm).

**Snip mantiene un historial local buscable del portapapeles mediante `ctx.snip` y nueve herramientas `snip_*`, con la captura del SO desactivada por defecto, redacción de secretos (`[redacted:<reason>]`) y etiquetado obligatorio `tainted: true` y `taintSource: "clipboard"`.**

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio del host `ctx.snip` y configuración

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- La búsqueda devuelve un sobre estándar `os.result/v1` con identificadores `clipboard://<id>`.
- Por defecto conserva entradas durante `ttlMs` (24 h), hasta `maxEntries` (200) y `maxBytes` (64 KiB); `stateFile` escribe JSON plano de forma atómica con modo `0600`.

## Captura opcional del SO y tokens de contaminación

- **Captura del portapapeles del SO**: `capture.enabled` es `false` por defecto; al activarlo usa Windows WinRT/`Get-Clipboard`, macOS `pbpaste` o Linux `wl-paste`/`xclip`.
- **Aislamiento de contaminación**: cada entrada lleva `tainted: true` y `taintSource: "clipboard"`. `snip_get` emite un `taintToken` de 256 bits local al proceso (válido `taintTtlMs`, por defecto 15 min, máx. `taintMaxTokens`, nunca guardado en `stateFile`) verificable con `verifyTaintToken`.

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `snip_add` | Añadir manualmente una entrada al portapapeles |
| `snip_capture` | Capturar una vez desde el portapapeles del SO (requiere captura habilitada) |
| `snip_watch_start` | Iniciar el sondeo del portapapeles del SO |
| `snip_watch_stop` | Detener el sondeo del portapapeles |
| `snip_search` | Buscar en el historial dentro de un sobre `os.result/v1` |
| `snip_get` | Leer el contenido completo por identificador y emitir un `taintToken` local al proceso |
| `snip_list` | Listar resúmenes de entradas recientes |
| `snip_forget` | Eliminar una entrada |
| `snip_clear` | Vaciar el registro del portapapeles |

## Seguridad y limitaciones

- `excludeSecrets: true` sustituye textos parecidos a secretos por `[redacted:<reason>]` de mejor esfuerzo y no reemplaza a un almacén de credenciales.
- Los `taintToken` viven solo en memoria durante `taintTtlMs` y caducan al reiniciar; si se configura `stateFile`, se guarda como JSON plano con modo `0600`.

## Pruebas y licencia

```sh
cd packages/snip
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
