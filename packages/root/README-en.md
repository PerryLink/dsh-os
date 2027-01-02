# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Named, explainable environment profile ledger for DeepSeek Harness (current repo version: `0.1.3`; registered npm version: `0.1.2`; unpublished repo versions are not npm latest).

**Root is an environment profile ledger and interpreter — it never reads or writes `process.env`.** `ctx.env` and five `root_*` tools record named profiles with inheritance, deny rules, and per-key provenance, resolving them into one effective view without mutating processes, shells, proxies, or `.env` files.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, zero runtime dependencies, Node.js 22.19+ (or 24.9+).

## Host service `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

Provides `set`, `get`, `list`, `remove`, `resolve(name, { layer }?)`, and `explain(name, key)`, returning deep copies or structured provenance.

## Profile schema & resolution

- **Validation**: variable names match `^[A-Z_][A-Z0-9_]*$`; `vars` screens for secret-like values (failing with `secret_in_vars`; use `secretRefs` references instead); `proxy` forbids embedded userinfo; `deny` supports case-insensitive globs (`A-Z a-z 0-9 _ . * -`, max 128 chars); unknown fields are rejected.
- **Inheritance & visibility ceiling**: `resolve()` merges ancestors to target across `vars`/`secretRefs`, `proxy` (field by field), `pathPrepend` (deduplicated in order), and `deny` (union stripped into `denied`). `{ layer }` enforces `user < workspace < agent`, failing with `layer_forbidden` above ceiling; `explain()` never exposes values of denied keys.

## Persistence

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

Setting `stateFile` writes `{ "version": 1, "profiles": [...] }` atomically with mode `0600` on every `set`/`remove` (rolling back memory on write failure); corrupt state throws `state_invalid`.

## Agent tools

| Tool | Purpose |
| --- | --- |
| `root_set` | Create or replace a profile (always stored as `trust: agent`, `scope: agent`) |
| `root_get` | Read one profile (throws `profile_not_found`) |
| `root_list` | List all profiles |
| `root_resolve` | Resolve one profile at the `agent` ceiling (no `layer` argument) |
| `root_explain` | Explain one key's source, overrides, or deny reason at the `agent` ceiling |

## Security & limitations

- No environment injection, proxy installation, or credential resolution; `root_set` cannot create profiles above `agent` trust; secret screening in `vars` is best-effort and does not replace a credential store.

## Tests & License

```sh
cd packages/root
node --test
```

License: MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
