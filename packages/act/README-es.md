# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro tipado de acciones y bus de acciones para agentes en DeepSeek Harness (versión actual del repositorio: `0.7.1`; versión registrada publicada: `0.7.0` — las versiones no publicadas del repositorio no se presentan como la última versión de npm).

Act es un **bus de acciones**, no un ejecutor de tareas de repositorio: los plugins registran `ActionDescriptor` tipados una sola vez y humanos, agentes y front-ends invocan las mismas acciones mediante un registro único con verificación de Grants, vista previa (preview) y deshacer (undo). Mantiene compatibilidad con `echo` / `now` / `list`, añade `fs.read` / `fs.write` / `fs.list` / `fs.undo`, doble Grant para escrituras contaminadas y sobres `os.result/v1`.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete independiente de código abierto de la comunidad.

## Instalación

```sh
dsh plugin --profile web add dsh-act
```

ESM puro, Node.js 22+, cero dependencias en tiempo de ejecución y sin paso de compilación.

## Configuración

Pasa un objeto de configuración opcional al montar el plugin:

```js
apply(ctx, {
  workdir: '/home/me/project', // raíz absoluta permitida, por defecto process.cwd()
  maxReadBytes: 256 * 1024,    // por defecto 256 KiB
  maxWriteBytes: 1024 * 1024,  // por defecto 1 MiB
})
```

`workdir` se canoniza con `realpath` al montar y debe ser un directorio existente. Todas las acciones del sistema de archivos quedan restringidas a ese árbol.

## Acciones integradas

| id | riesgo | argumentos | resultado |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` limita la salida a `maxReadBytes` (256 KiB por defecto); `maxBytes` por llamada solo puede reducir el límite.
- `fs.write` escribe un archivo temporal hermano y lo renombra atómicamente; superar `maxWriteBytes` devuelve `E_TOO_LARGE` y las llamadas contaminadas requieren además el Grant `:tainted`.
- `fs.list` devuelve rutas absolutas (`limit` por defecto 200, máximo 1000); `recursive: true` no sigue enlaces simbólicos.
- `act_list` expone el `risk` de cada acción para saber qué acciones requieren Grant.

## Seguridad de rutas

Todo argumento `path` debe cumplir:

1. Ser una ruta absoluta (las rutas relativas fallan con `E_PATH`).
2. No contener bytes NUL ni segmentos `..`.
3. Canonizarse con `realpath` dentro de `workdir`.
4. Rechazar enlaces simbólicos que escapen de `workdir` con `E_PATH_OUTSIDE`.

Esto es contención de rutas, no un sandbox del sistema operativo.

## Grants

Las acciones `read` se ejecutan directamente. Las acciones `write` y `danger` consultan primero el servicio opcional `Allow`:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

Si `Allow` falta, lanza error, no autoriza o no hay `subject`, `invoke()` falla cerrado devolviendo `grant_required` sin ejecutar la acción.

## Escrituras contaminadas (Tainted writes)

Cuando `meta.tainted === true` o se pasa un `meta.taintToken` no vacío, `invoke()` ejecuta dos comprobaciones en orden:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

Si falta cualquiera de los dos Grants, devuelve `grant_required` con la `capability` faltante. `preview: true` se ejecuta antes de validar Grants y nunca escribe en disco.

## Vista previa (Preview)

Las escrituras pueden previsualizarse sin pedir Grant ni tocar el disco:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

Valida ruta, texto y límites, calcula un diff por líneas y no crea ni modifica archivos.

## Deshacer (Undo)

Un `fs.write` exitoso devuelve un `undoToken` de un solo uso:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- Archivos existentes: restaura el contenido anterior de forma atómica; archivos nuevos: los elimina.
- Token UUID aleatorio válido 5 minutos solo en memoria (máx. 16 entradas / 1 MiB por entrada).
- Si el archivo cambió externamente, devuelve `E_UNDO_STALE`.

## API de servicio

El plugin expone `ctx.act`:

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

Códigos de error frecuentes: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## Herramientas del agente

- `act_list` — solo lectura; `query` opcional, devuelve sobre `os.result/v1` y el arreglo `actions`.
- `act_invoke` — `id` obligatorio, `args`, `preview`, `tainted`, `taintToken` opcionales.

## Pruebas

```sh
cd packages/act
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
