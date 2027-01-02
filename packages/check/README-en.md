# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Upgrade regression canary for DeepSeek Harness (repository version: `0.4.1`; published registry record: `0.4.0` — unreleased repository versions are not claimed as npm latest).

`dsh-canary` (product name **Check**) is an **upgrade canary, not an update checker**: it compares paired baseline and candidate runs across four dimensions (`result`, `trajectory`, `cost`, and `approvals`) and fails CI only on real regressions. `check_compare` keeps the `dsh.check.diff/v1` report and adds a bounded `os.result/v1` envelope; `dsh-check run` executes `dsh --profile headless --json` per task to produce diffable `run-<id>.json` files (a real runner requires a DSH checkout/CLI and model key; the `check_run` agent tool requires an Allow Grant, is budget-capped, and is audited).

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community open-source package.

## Install

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

As a Cordis plugin:

```sh
dsh plugin --profile web add dsh-canary
```

Requires Node.js 22.19+ (or 24.9+). Zero runtime dependencies.

## CLI & Runner

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

Exit codes: `0` for `pass`/`warning` or all tasks succeeded; `1` for `regression` or any failed run task; `2` for usage/input errors (such as missing `--dsh-bin`).

Programmatic use:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

Timeouts are owned by the runner (`SIGINT` followed by `SIGKILL` after a 5 s grace period). Captured stdout is capped at 2 MiB and stderr at 64 KiB.

## Safety defaults

- **Grant first**: The `check_run` agent tool requires an Allow Grant for `check:run` (or `act:invoke:check.run`); missing grants fail closed with `E_DENIED` and an `allow_request` hint.
- **Budget caps**: Rolling-hour `maxRunsPerHour` (default 10) always applies; `maxCostUsd` (default 5) applies when `costMeter` is configured, returning `E_LIMIT` when exhausted.
- **Sanitized env & executable pin**: Only `PATH`, `HOME`, `DSH_*`, and `NODE_*` are inherited (`NODE_OPTIONS` and host API keys are dropped); `allowedDshBins` pins `dshBin`.
- **Audit**: Every run appends metadata to `ctx.check.audit()` (last 200 entries) without ever recording prompts.

## Diff rules & JSON report

| Dimension | Change | Verdict |
| --- | --- | --- |
| result | Any deep difference or missing task | **regression** |
| trajectory | `errors` increases | **regression** |
| trajectory | `steps` or `toolCalls` increases **> 20%** | warning |
| cost | `usd` increases **> 25%** | warning |
| approvals | `asked` or `rejected` increases | warning |

Thresholds are strict (exactly +20% / +25% is not a warning). Warnings keep exit code `0`; any non-flaky regression exits `1`. `--json` outputs `dsh.check.diff/v1`.

## Cordis plugin & Agent tools

Mounted via `cordis.patch.yml` providing `ctx.check` (`compare`, `run`, `audit`):

- `check_compare` — accepts `old` and `new` run objects plus optional `allowFlaky`, returning `dsh.check.diff/v1` and an `os.result/v1` envelope (`summaryText`, `regressions`, `warnings`, `next`).
- `check_run` — registered only when `dshBin` or an injected `runner` is configured, gated by Allow Grant, budget caps, and audit logging.

## Test

```sh
cd packages/check
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`).
