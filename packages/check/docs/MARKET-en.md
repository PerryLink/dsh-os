# dsh-canary — Paired-Environment Upgrade Regression Canary for DSH

`dsh-canary` (Check) compares paired baseline and candidate runs across result, trajectory, cost, and approvals via CLI and Cordis plugin (`ctx.check`), failing CI only on genuine regressions during DSH, model, or plugin upgrades.

## Key Highlights

- **Four-Dimension Diffing**: Evaluates `result`, `trajectory`, `cost`, and `approvals`, with `--allow-flaky` support.
- **Controlled Headless Runner**: `dsh-check run` spawns `dsh --profile headless --json` per task with `SIGINT -> SIGKILL` timeout handling.
- **Safety Defaults**: `check_run` enforces Allow Grants, hourly/USD budget caps, allowlisted env vars, and prompt-free audit logs.
- **Zero Runtime Dependencies**: Plain ESM for Node.js 22.19+; independent open-source package not affiliated with DeepSeek.
