# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Optional cost adapter for DeepSeek Harness: meter passthrough plus a local USD budget ledger and pre-flight gate (repository version: `0.1.2`; published registry record: `0.1.1` — unreleased repository versions are not claimed as npm latest).

**This module is an adapter, not a meter.** Pair with `dsh-cost-meter` for spend summaries; `dsh-price` (product name **Cost**) handles only local USD budgets and the pre-flight gate — it **never counts tokens, prices calls, stores spend history, or makes network requests**.

> `dsh-cost` on npm belongs to another project; this module is published as `dsh-price`.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community open-source package.

## Install

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

Zero runtime dependencies, no build step, Node.js 22.19+ (or 24.9+).

## What it is / is not

| Capability | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| Token counting, pricing, spend ledger | yes | **no** |
| Reads an installed meter | — | yes (`ctx.costMeter` / `ctx.cost`) |
| Local USD budget ledger | optional built-in | **yes** (`ctx.cost`) |
| Pre-flight budget gate (`E_LIMIT`) | — | **yes** |
| Network / telemetry | own policy | **none** |

Without a meter, `summary()` reports unavailable while the budget ledger and pre-flight gate continue to work.

## Host service `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// Over-limit returns { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` inspects `ctx.costMeter` first (skipping itself to prevent recursion) and projects `today`, `month`, `total`, and `budgetUsed` from `dsh-cost-meter`'s `getState()`; failures never throw and return `{ available: false, reason }`.
- Budgets are keyed by `(scope, period)` (`scope`: exact or `global`/`*`; `period`: `session`/`day`/`month`/`total`). `check()` evaluates every matching budget strictly, returning `E_LIMIT` on excess; invalid inputs throw `E_INVALID_ARGUMENT`.
- In-memory by default; pass `{ stateFile }` for atomic JSON persistence (version `1`). Malformed or unreadable state fails closed with `E_STATE` at mount time.

## Agent tools

- `cost_summary` — no arguments; returns `summary()`.
- `cost_budget_set` — required `limitUsd`; optional `scope`, `period`.
- `cost_budget_check` — required `estimatedUsd`; optional `scope`, `spentUsd`, `period`; over-limit returns `{ allowed: false, code: 'E_LIMIT' }`.

## Test

```sh
cd packages/cost
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
