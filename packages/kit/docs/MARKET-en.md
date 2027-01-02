# dsh-os-kit — One-Command Meta Bundle for Six Core dsh-os Modules

`dsh-os-kit` is a dependency-only Cordis meta bundle that installs and mounts `dsh-act`, `dsh-allow`, `dsh-snip`, `dsh-canary`, `dsh-os-kernel`, and `dsh-os-shell` in one command, with zero business code.

## Highlights

- **Single install**: `dsh plugin --profile web add dsh-os-kit` installs and mounts all six core modules via one `insert`.
- **Independent upgrades**: uses compatible semver ranges, preserves module defaults, and removing the kit leaves directly installed modules intact.
- **Pure meta bundle**: declares `"kit": true`, zero runtime logic, not affiliated with DeepSeek.
