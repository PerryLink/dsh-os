# dsh-price — Cost Adapter & Local USD Budget Pre-Flight Gate for DSH

`dsh-price` (Cost) is an optional cost adapter (`ctx.cost`) for DeepSeek Harness: it passes through `dsh-cost-meter` summaries and enforces a local USD budget ledger and pre-flight gate (`E_LIMIT`) without counting tokens or making network requests.

## Key Highlights

- **Clear Separation**: Focuses strictly on local USD budgets and pre-flight gating, working with or without `dsh-cost-meter`.
- **Multi-Period Budgets**: Supports `(scope, period)` limits across `session`, `day`, `month`, and `total` with global + exact scope evaluation.
- **Atomic Persistence**: Optional `{ stateFile }` atomic JSON ledger failing closed (`E_STATE`) on corruption.
- **Zero Runtime Dependencies**: Plain ESM for Node.js 22.19+; independent open-source package not affiliated with DeepSeek.
