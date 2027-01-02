# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Read-only install doctor and first-run wizard for the `dsh-os` module family (current repo version: `0.1.2`; registered npm version: `0.1.1`; unpublished repo versions are not npm latest).

`dsh-help` provides the `ctx.help` host seam and three read-only agent tools. It inspects the current Cordis context and returns findings and ordered command plans — **never installing packages, spawning processes, writing files, or contacting a network**.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-help
```

Zero runtime dependencies, no build step, Node.js 22.19+ (or 24.9+).

## Host seam `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // calls ctx.provide('help', service)
// or consume the seam:
const help = ctx.get('help')
```

`apply(ctx)` returns the service and registers the tools when `ctx.tools` is available. The service works standalone without a tool registry.

| Method | Result |
| --- | --- |
| `doctor()` | Node and DSH version (reading `ctx.get('dshVersion')` then `process.env.DSH_VERSION`), status of all 11 `dsh-os` modules, and suggested commands. |
| `firstRun()` | Five-step quickstart workflow, each step paired with a command. |
| `installPlan(modules)` | Dependency-ordered `dsh plugin --profile web add ...` steps accepting package, product, or service names. |

## Agent tools

| Tool | Parameters | Returns |
| --- | --- | --- |
| `help_doctor` | none | Health report, missing modules, and install suggestions (`ok: true` only when Node matches and no module is missing). |
| `help_first_run` | none | Five quickstart steps (install Check, generate baseline run, diff runs, install Allow/Act, dump config). |
| `help_install_plan` | `modules: string[]` | Deduplicated, dependency-ordered commands and notes (`executes: false`; empty array returns an empty plan with a hint; unknown names throw `E_INVALID_ARGUMENT`). |

All three tools are read-only and return lossless JSON text. `help_install_plan` places `Check` first and orders `Allow` before `Act`.

## Boundaries

- **No installation**: prints commands only; spawns nothing and always returns `executes: false`.
- **No network**: contacts no registry, marketplace, or update endpoint.
- **No user-data writes**: never modifies profiles, credentials, sessions, or files; reads only `ctx` seams and `DSH_VERSION`.
- **No hidden state**: every call recomputes fresh results from the current context.

## Tests

```sh
cd packages/help
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
