# dsh-act Screenshot Storyboard

1. **Action Registry Overview**: Output of `act_list` showing `os.result/v1` envelope with `risk` labels (`read` / `write`).
2. **Dry-Run Preview**: Calling `act_invoke` on `fs.write` with `preview: true` displaying line-level diff before requesting a grant.
3. **Grant Gate & Undo**: `grant_required` response with `allow_request` hint, followed by authorized write returning `undoToken` and `fs.undo` restoring prior content.
