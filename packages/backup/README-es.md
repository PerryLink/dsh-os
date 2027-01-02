# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Manifiestos de instantáneas de sistema de archivos de solo lectura con lista blanca y planes de restauración para DeepSeek Harness (versión actual del repositorio: `0.2.1`; versión registrada publicada: `0.2.0` — las versiones no publicadas no se presentan como la última versión de npm).

`dsh-timecapsule` (nombre de producto **Backup**) es una **herramienta de inventario y planificación de solo lectura, no un motor de copias de seguridad**: registra manifiestos de metadatos, compara dos manifiestos y calcula planes de restauración (`add`/`overwrite`/`delete`), **sin copiar, mover, eliminar ni escribir nunca en el destino**.

> `dsh-backup` en npm pertenece a otro proyecto; este módulo se publica como `dsh-timecapsule`.

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete independiente de código abierto de la comunidad.

## Instalación

```sh
dsh plugin --profile web add dsh-timecapsule
```

Se monta mediante `cordis.patch.yml` proporcionando `ctx.backup`. Cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+), sin paso de compilación.

## Servicio de host y configuración

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // por defecto [process.cwd()]
  maxFiles: 10_000,               // límite duro: 10,000
  maxBytes: 100 * 1024 * 1024,    // límite duro: 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // límite duro: 10 MiB
  excludeSensitive: true,         // exclusiones sensibles por defecto
  exclude: ['**/*.tmp'],          // exclusiones adicionales
  hash: 'sha256',                 // opcional; no lee contenido por defecto
})
```

`ctx.get('backup')` expone `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore` y `forget`. El registro y la auditoría residen solo en memoria del proceso.

## Instantánea, comparación y plan de restauración

- `snapshot({ root, include?, exclude? })` — recopila metadatos en un manifiesto `dsh.backup.snapshot/v1` (no sigue enlaces simbólicos).
- `diff(idA, idB)` — compara manifiestos por ruta relativa `rel`, devolviendo `added`, `removed`, `changed` sin escribir nada.
- `planRestore(id, { target })` — genera `dsh.backup.plan/v1` de solo lectura (`execute: false`); si `target` no existe se trata como vacío sin crearlo.
- `audit(count?)` — devuelve hasta 200 registros de auditoría recientes sin incluir nombres de archivo.

## Seguridad de rutas, exclusiones sensibles y límites

- `root` y `target` deben ser rutas absolutas sin `..` ni NUL, canonizadas con `realpath` dentro de `allowedRoots`; `/` y el directorio personal siempre están prohibidos (`E_FORBIDDEN_ROOT`).
- Exclusiones por defecto: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (las herramientas del agente no pueden desactivarlas).
- Límites duros: `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB; cualquier exceso falla cerrado con `E_LIMIT`.

## Herramientas del agente y códigos de error

| Herramienta | Argumentos | Resultado |
| --- | --- | --- |
| `backup_snapshot` | `root` (obligatorio), `include?`, `exclude?` | Manifiesto de instantánea |
| `backup_diff` | `idA`, `idB` (obligatorios) | Informe `diff()` |
| `backup_plan_restore` | `id`, `target` (obligatorios) | Informe `planRestore()` |

Códigos de error: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## Pruebas

```sh
cd packages/backup
node --test
```

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
