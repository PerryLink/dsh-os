# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Búsqueda de evidencia entre fuentes y resolución verificable de referencias `dsh://` para DeepSeek Harness (versión actual del repositorio: `0.5.2`; versión registrada en npm: `0.5.1`; las versiones no publicadas del repositorio no son la última en npm).

**Seek agrega evidencia de múltiples fuentes mediante `ctx.evidence` y cuatro herramientas `seek_*`, emitiendo referencias verificables `dsh://<source>/<id>` en un sobre `os.result/v1`.** Cada resultado combinado se marca con `tainted: true` y `taintSource`, los resultados parciales sobreviven a fallos mediante `Promise.allSettled` y se pueden autodetectar proveedores propios opcionales.

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio del host `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- Devuelve un sobre estándar `os.result/v1` (`limit` por defecto `10`, máx. `50`, con `offset` y `timeoutMs` por defecto `10000`).
- Ejecuta proveedores en paralelo con `Promise.allSettled` para devolver resultados parciales si alguno falla o caduca, registrando fallos en `errors`.
- Cada resultado combinado lleva `tainted: true` y `taintSource`; las referencias siguen `dsh://<source>/<id>` (máx. 512 caracteres).

## Proveedores propios integrados

Al llamar a `seek_register_defaults` (o mediante autodetección) se conectan opcionalmente tres proveedores propios:

- **`locator`**: usa `locator_find` (modo contenido) y `locator_resolve` (modo metadatos); impone `pathPrefix=<cwd>` en fail-closed y devuelve `E_UNAUTHORIZED` si falta `cwd`.
- **`memento`**: consulta `ctx.memory.query` estrictamente con `scope: "user-global"` y `agentKey`, sin consultar nunca el ámbito workspace.
- **`trace`**: conecta `ctx.trace.search`/`list` solo sobre el registro activo, emitiendo `resolvable: true` y `tainted: true`.

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `seek_search` | Buscar en proveedores registrados y devolver una página `os.result/v1` |
| `seek_resolve` | Resolver una referencia `dsh://<source>/<id>` a su contenido completo |
| `seek_providers` | Listar proveedores registrados y sus capacidades |
| `seek_register_defaults` | Detectar y registrar automáticamente los proveedores propios disponibles (`locator` / `memento` / `trace`) |

## Seguridad y limitaciones

- Todos los resultados combinados se marcan como no confiables (`tainted: true`, `taintSource`) para su aislamiento explícito en políticas posteriores.
- `locator` aplica un prefijo de directorio de trabajo fail-closed; `memento` nunca cruza a memoria de workspace.
- `timeoutMs` acota cada búsqueda o resolución para evitar bloqueos por proveedores lentos.

## Pruebas y licencia

```sh
cd packages/seek
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
