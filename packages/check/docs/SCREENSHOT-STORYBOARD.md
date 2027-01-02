# dsh-canary Screenshot Storyboard

1. **Task Suite Scaffold**: Running `dsh-check init` and `dsh-check list --file check.tasks.json`.
2. **Paired Run Diff**: Running `dsh-check diff --old baseline.json --new candidate.json --json` showing `dsh.check.diff/v1` verdict (`regression` vs. `warning`).
3. **Agent Envelope**: `check_compare` returning `summaryText`, `regressions`, `warnings`, and `next` recommendations.
