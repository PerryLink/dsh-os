# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> One install for the six core `dsh-os` modules: Act, Allow, Snip, Check, Kernel, and Shell (current repo version: `0.10.1`; registered npm version: `0.10.0`; unpublished repo versions are not npm latest).

`dsh-os-kit` is a dependency-only Cordis meta bundle containing no business code, service, or agent tool. Its `index.js` is an empty plugin entry; every behavior belongs to the six independently versioned modules below:

| Module | Package | Host seam |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install all six at once

```sh
dsh plugin --profile web add dsh-os-kit
```

The kit pulls in all six modules and mounts them via a single `insert` in `cordis.patch.yml`. It ships no `config`, so each module keeps its own defaults and can still be overridden by id.

## Install individually

Each module is published standalone if you only need a subset:

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## Removing the kit

```sh
dsh plugin --profile web remove dsh-os-kit
```

Removing the kit does not affect modules installed directly in your profile; modules that arrived solely through the kit may be pruned with it.

## The dependency exception

The `dsh-os` module contract forbids runtime dependencies for regular modules; **Kit is the documented exception** (`"kit": true` in its manifest). It contains no runtime logic, and its six compatible semver `dependencies` are `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0`, and `dsh-os-shell ^0.4.0`.

## Requirements

Node.js 22.19+ (or 24.9+) and DSH `>=0.2.1-rc.2 <0.5.0-0`.

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
