# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Una sola instalación para los seis módulos centrales de `dsh-os`: Act, Allow, Snip, Check, Kernel y Shell (versión actual del repositorio: `0.10.2`; versión registrada en npm: `0.10.1`; las versiones no publicadas no son la última de npm).

`dsh-os-kit` es un meta-paquete Cordis compuesto solo por dependencias, sin código de negocio, servicios ni herramientas de agente. Su `index.js` es una entrada vacía y toda la funcionalidad reside en los seis módulos independientes:

| Módulo | Paquete | Servicio de host |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**Sin afiliación con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente de código abierto.

## Instalar los seis a la vez

```sh
dsh plugin --profile web add dsh-os-kit
```

El kit instala los seis módulos y los monta con un solo `insert` en `cordis.patch.yml`. No incluye `config`, de modo que cada módulo conserva sus valores por defecto.

## Instalar por separado

Cada módulo es independiente si solo necesitas un subconjunto:

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## Eliminar el kit

```sh
dsh plugin --profile web remove dsh-os-kit
```

Quitar el kit no afecta a los módulos instalados directamente en tu perfil; los instalados solo como dependencias del kit pueden retirarse con él.

## Excepción de dependencias

El contrato de módulos `dsh-os` prohíbe dependencias de ejecución; **Kit es la excepción documentada** (`"kit": true` en el manifiesto). No contiene lógica de ejecución y declara los seis rangos semver compatibles: `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0` y `dsh-os-shell ^0.4.0`.

## Requisitos

Node.js 22.19+ (o 24.9+) y DSH `>=0.2.1-rc.2 <0.5.0-0`.

## Licencia

MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x y contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
