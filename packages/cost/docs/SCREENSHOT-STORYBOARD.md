# dsh-price Screenshot Storyboard

1. **Budget Setup**: Calling `cost_budget_set` for `scope: "session:42"`, `limitUsd: 2`, `period: "session"`.
2. **Pre-Flight Check**: Calling `cost_budget_check` with `estimatedUsd: 1.5` (allowed, `remainingUsd: 0.5`) vs. `estimatedUsd: 9` (denied, `code: "E_LIMIT"`).
3. **Meter Summary Passthrough**: Calling `cost_summary` projecting `today`, `month`, `total`, and `budgetUsed` from `dsh-cost-meter`.
