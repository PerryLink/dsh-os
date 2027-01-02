# dsh-help — Read-Only Install Doctor & First-Run Wizard for dsh-os

`dsh-help` (product name Help) provides the `ctx.help` host service and three read-only agent tools (`help_doctor`, `help_first_run`, `help_install_plan`) to inspect Node/DSH versions and 11 `dsh-os` modules, returning dependency-ordered install suggestions without executing installs, writing files, or accessing the network.

## Highlights

- **Read-only diagnostics**: inspects `ctx` seams and `DSH_VERSION` to report environment health and missing modules.
- **Dependency-safe ordering**: `installPlan()` deduplicates aliases and orders `Check` first and `Allow` before `Act`.
- **Zero side effects**: spawns no processes, makes no network calls, writes no user data, and always returns `executes: false`.
- **Zero runtime dependencies**: pure ESM for Node.js 22.19+, not affiliated with DeepSeek.
