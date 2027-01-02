# dsh-nest Screenshot Storyboard

1. **Global & Workspace Profiles (`nest_set` / `nest_list`)**: Storing `global` defaults and `/work/acme` overrides with automatic `version: 1`.
2. **Dry-Run Diff (`nest_diff`)**: Previewing `{ hasChanges: true, changes: [...] }` and next version before persisting.
3. **One-Step Inheritance (`resolve`)**: Merging `global` → `/work/acme` with deduplicated `contextFiles`/`skills`/`owners` and shallow-merged `defaults`.
