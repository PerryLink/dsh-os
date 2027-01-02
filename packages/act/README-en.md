# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Typed action registry and agent-facing action bus for DeepSeek Harness (repository version: `0.7.2`; published registry record: `0.7.1` — unreleased repository versions are not claimed as npm latest).

Act is an **action bus**, not a repository task runner: plugins register typed `ActionDescriptor`s once, and humans, agents, and front-ends invoke the same actions through one registry and one grant, preview, and undo pipeline. Built-in actions keep `echo` / `now` / `list` compatible, add four filesystem actions (`fs.read` / `fs.write` / `fs.list` / `fs.undo`), enforce dual grants on tainted writes, and return bounded `os.result/v1` envelopes.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community open-source package.

## Install

```sh
dsh plugin --profile web add dsh-act
```

Plain ESM, Node.js 22+, zero runtime dependencies, and no build step.

## Configuration

Pass an optional config object when the plugin is mounted:

```js
apply(ctx, {
  workdir: '/home/me/project', // absolute allowlist root, default process.cwd()
  maxReadBytes: 256 * 1024,    // default 256 KiB
  maxWriteBytes: 1024 * 1024,  // default 1 MiB
})
```

`workdir` is canonicalized with `realpath` at mount time and must exist as a directory. Every filesystem action is restricted to that tree.

## Built-in actions

| id | risk | arguments | result |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` caps output at `maxReadBytes` (256 KiB default); per-call `maxBytes` may only lower the cap.
- `fs.write` writes to a sibling temporary file and atomically renames it into place; text over `maxWriteBytes` fails with `E_TOO_LARGE`, and tainted calls also need the `:tainted` grant.
- `fs.list` returns absolute paths (`limit` default 200, clamped to 1000); `recursive: true` descends into real subdirectories only and never follows symlinks.
- `act_list` returns each action's `risk` so callers know which actions require a grant.

## Path safety

Every `path` argument must satisfy all of the following:

1. Must be an absolute path (relative paths fail with `E_PATH`).
2. Must contain no NUL byte and no `..` segment.
3. Must canonicalize via `realpath` inside `workdir` (for new files, the deepest existing parent is canonicalized).
4. Any symlink target or parent escaping `workdir` is rejected with `E_PATH_OUTSIDE`.

This is path containment, not an OS sandbox: Act guarantees actions invoked through it are checked, but cannot stop other plugins in the same process from calling `node:fs` directly.

## Grants

`read` actions run directly. `write` and `danger` actions check the optional Allow service first:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

If Allow is absent, throws, returns non-affirmative, or no `subject` is present, `invoke()` fails closed with `grant_required` without executing the action. When Allow exposes `request`, the denial includes an `allow_request` hint.

## Tainted writes

When the caller or host sets `meta.tainted === true` or supplies a non-empty `meta.taintToken` (such as from `snip_get`), `invoke()` performs both checks in order:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

If either grant is missing, `invoke()` returns `grant_required` with the missing `capability` (tainted denials also include `tainted: true` and an `allow_request` hint). `preview: true` runs before grant checks and never touches disk. This is a minimal dual-grant gate, not full taint tracking.

## Preview

Writes can be previewed before requesting a grant or touching disk:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

Preview validates the path, text, and size caps, computes a line diff, and never writes, creates, or renames any file.

## Undo

A successful `fs.write` returns a single-use `undoToken`:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- Existing files are atomically restored; newly created files are removed.
- Tokens are random UUIDs valid for 5 minutes, stored in memory only (capped at 16 entries / 1 MiB per entry).
- Before restoring, `fs.undo` re-checks containment and compares the file hash; external modifications fail with `E_UNDO_STALE`.

## Service API

The plugin exposes `ctx.act`:

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

Filesystem `reason` codes: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## Agent tools

- `act_list` — read-only; optional `query` string. Returns the `os.result/v1` envelope (`summary`/`page`/`next`) plus the legacy `actions` array.
- `act_invoke` — required `id`, optional `args`, `preview`, `tainted`, `taintToken`. Non-read actions go through the Allow checks above.

## Test

```sh
cd packages/act
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
