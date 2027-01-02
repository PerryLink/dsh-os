# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Libro de registro versionado de perfiles de espacio de trabajo para DeepSeek Harness: contexto, preajustes de permisos, referencias de entorno y valores predeterminados (versión actual del repositorio: `0.1.1`; versión registrada en npm: `0.1.0`; las versiones no publicadas no son la última de npm).

**Este módulo es un registro validado y versionado de perfiles, no un aplicador en tiempo de ejecución.** Almacena perfiles, previsualiza cambios con `diff` y resuelve herencia en un paso (`global` → espacio de trabajo); aún no descubre `nest.profile.yml` ni aplica perfiles a sesiones o sandboxes.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente de código abierto.

## Instalación

```sh
dsh plugin --profile web add dsh-nest
```

ESM puro, cero dependencias de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio de host `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// o instanciar directamente con persistencia opcional stateFile:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // fusión de solo lectura: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // vista previa sin escribir
```

Ofrece `set`, `get`, `list`, `resolve`, `diff` y `remove`. Sin `stateFile`, todos los datos permanecen en memoria del proceso.

## Esquema de perfiles y herencia

- **Validación de esquema**: soporta `path` (ruta absoluta normalizada o `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (solo referencia, nunca secretos), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners` y `version` (entero ≥ 1). Las entradas inválidas fallan con códigos `code` estables.
- **Herencia en un paso (`resolve`)**: `GLOBAL` (`"global"`) es la base; los escalares se sobrescriben por el espacio de trabajo, `contextFiles`/`skills`/`owners` se unen sin duplicados (global primero) y `defaults`/`lifecycle` se fusionan superficialmente; lanza `E_NOT_FOUND` si ninguno existe.

## Versionado, `diff` y persistencia

- **Versionado optimista**: los perfiles nuevos inician en `version: 1`; `set()` reemplaza el registro completo y suma 1; versiones obsoletas o inválidas fallan con `E_VERSION` sin modificar el registro.
- **`diff(path, patch)`**: valida y normaliza igual que `set()` sin escribir, devolviendo `{ path, created, hasChanges, changes, current, next }`.
- **Persistencia atómica**: definir `stateFile` guarda JSON plano sin cifrar mediante archivo temporal + `rename` con modo `0600` (directorio `0700`); instantáneas corruptas lanzan `E_STATE_INVALID`.

## Herramientas de agente

| Herramienta | Argumentos | Resultado |
| --- | --- | --- |
| `nest_set` | `path` (requerido), `profile` (objeto requerido) | `{ profile }` |
| `nest_get` | `path` (requerido) | `{ profile }` (lanza `E_NOT_FOUND` si falta) |
| `nest_list` | ninguno | `{ profiles }` |
| `nest_diff` | `path` (requerido), `patch` | resultado de `diff()` |
| `nest_remove` | `path` (requerido) | `{ path, removed }` |

Todas aceptan `"global"` y operan únicamente sobre el registro de Nest sin tocar archivos, permisos ni entorno.

## Límites

- Sin descubrimiento ni vigilancia de `nest.profile.yml`; sin aplicación en sesiones/sandboxes; sin llamadas a Root, Allow o Check; sin red, temporizadores, cifrado ni sincronización multiequipo.

## Pruebas y licencia

```sh
cd packages/nest
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x y contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
