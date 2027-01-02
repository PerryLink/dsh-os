# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro de perfiles de entorno con nombre y trazabilidad para DeepSeek Harness (versión actual del repositorio: `0.1.3`; versión registrada en npm: `0.1.2`; las versiones no publicadas del repositorio no son la última en npm).

**Root es un registro e intérprete de perfiles de entorno: nunca lee ni escribe `process.env`.** `ctx.env` y cinco herramientas `root_*` registran perfiles con herencia, reglas de denegación y procedencia por clave, resolviéndolos en una vista efectiva sin modificar procesos, shells, proxies ni archivos `.env`.

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio del host `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

Ofrece `set`, `get`, `list`, `remove`, `resolve(name, { layer }?)` y `explain(name, key)`, devolviendo copias profundas o procedencia estructurada.

## Esquema de perfiles y resolución

- **Validación**: los nombres de variables deben cumplir `^[A-Z_][A-Z0-9_]*$`; `vars` inspecciona valores con aspecto de secreto (falla con `secret_in_vars`; usa `secretRefs` en su lugar); `proxy` prohíbe credenciales embebidas; `deny` admite patrones glob sin distinción de mayúsculas (`A-Z a-z 0-9 _ . * -`, máx. 128 caracteres); los campos desconocidos se rechazan.
- **Herencia y techo de visibilidad**: `resolve()` combina ancestros hasta el objetivo en `vars`/`secretRefs`, `proxy` (campo a campo), `pathPrepend` (sin duplicados manteniendo orden) y `deny` (unión excluida en `denied`). `{ layer }` aplica `user < workspace < agent` y falla con `layer_forbidden` por encima del techo; `explain()` nunca expone valores de claves denegadas.

## Persistencia

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

Al definir `stateFile`, cada `set`/`remove` escribe `{ "version": 1, "profiles": [...] }` de forma atómica con modo `0600` (revirtiendo la memoria si falla la escritura); un archivo dañado lanza `state_invalid`.

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `root_set` | Crear o reemplazar un perfil (siempre guardado como `trust: agent`, `scope: agent`) |
| `root_get` | Leer un perfil (lanza `profile_not_found`) |
| `root_list` | Listar todos los perfiles |
| `root_resolve` | Resolver un perfil con techo `agent` (sin argumento `layer`) |
| `root_explain` | Explicar origen, sobrescritura o motivo de denegación de una clave con techo `agent` |

## Seguridad y limitaciones

- No realiza inyección de entorno, instalación de proxy ni resolución de credenciales; `root_set` no puede crear perfiles por encima de la confianza `agent`; la detección de secretos en `vars` es de mejor esfuerzo y no sustituye a un almacén de credenciales.

## Pruebas y licencia

```sh
cd packages/root
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
