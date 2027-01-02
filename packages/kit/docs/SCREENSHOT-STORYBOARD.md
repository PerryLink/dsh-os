# dsh-os-kit Screenshot Storyboard

1. **One-Command Install**: Running `dsh plugin --profile web add dsh-os-kit` pulling all six core modules (`act`, `allow`, `snip`, `canary`, `kernel`, `shell`).
2. **Composed Profile (`dsh --dump-config`)**: Showing all six host seams (`ctx.act`, `ctx.allow`, `ctx.snip`, `ctx.check`, `ctx.kernel`, `ctx.osShell`) mounted cleanly with module defaults intact.
3. **Clean Removal**: Removing `dsh-os-kit` while directly added modules stay installed.
