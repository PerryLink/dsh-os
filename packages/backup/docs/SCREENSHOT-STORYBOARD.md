# dsh-timecapsule Screenshot Storyboard

1. **Snapshot Manifest**: Calling `backup_snapshot` on an allowlisted workspace root returning `dsh.backup.snapshot/v1` with sensitive paths excluded.
2. **Manifest Diff**: Running `backup_diff` across two snapshots highlighting `added`, `removed`, and `changed` relative paths.
3. **Read-Only Restore Plan**: Running `backup_plan_restore` returning `execute: false` with `add`/`overwrite`/`delete` counts.
