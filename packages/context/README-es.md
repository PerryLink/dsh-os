# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Protocolo de proveedores de contexto de solo lectura para DeepSeek Harness (versión actual del repositorio: `0.1.1`; versión registrada publicada: `0.1.0` — las versiones no publicadas no se presentan como la última versión de npm).

`dsh-scene` (nombre de producto **Context**) ofrece el registro `ctx.context` y el contrato de instantáneas paralelas: cada proveedor aporta cualquier subconjunto de `app`, `window`, `selection`, `clipboard` y `files`, y `snapshot()` los combina por nombre aislando los fallos individuales. **Context no lee el portapapeles del sistema** (el historial corresponde a `dsh-snip`) ni accede a ventanas o selecciones reales.

> `dsh-context` en npm pertenece a otro proyecto; este módulo se publica como `dsh-scene`.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete independiente de código abierto de la comunidad.

## Instalación

```sh
dsh plugin --profile web add dsh-scene
```

Montado mediante `cordis.patch.yml` proporcionando `ctx.context`. Requiere Node.js 22.19+ (o 24.9+), cero dependencias y sin compilación.

## Servicio e instantánea

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- Ejecuta `get()` en paralelo para todos los proveedores seleccionados, fusiona por nombre y clona en profundidad las cargas.
- El fallo de un proveedor no hace fallar la instantánea; se registra en `errors` como `{ provider, code, message }` (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- Los duplicados lanzan `E_CONFLICT`; solicitar un nombre no registrado lanza `E_NOT_FOUND`.

## Protocolo de proveedores (Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` y `get` son obligatorios; `get()` devuelve cualquier subconjunto de los cinco campos. Context no declara capacidades del sistema operativo ni realiza accesos al SO.

## Herramientas del agente

| Herramienta | Argumentos | Resultado |
| --- | --- | --- |
| `context_snapshot` | `providers` (arreglo opcional) | Objeto `dsh.context.snapshot/v1` |
| `context_providers` | ninguno | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | ninguno | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` registra de forma idempotente un proveedor sintético `demo` sin acceso al sistema operativo.

## Alcance

- **Incluido**: registro/baja de proveedores, instantáneas paralelas, aislamiento de fallos, validación de campos y las tres herramientas del agente.
- **No incluido**: detección real de app activa, enumeración de ventanas, lectura de selección de texto, acceso al portapapeles del SO o E/S de red.

## Pruebas

```sh
cd packages/context
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
