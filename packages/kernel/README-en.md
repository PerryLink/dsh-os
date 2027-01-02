# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Thin capability kernel for `dsh-os`: descriptor protocol, registry, legacy tool bridge, six `os_*` verbs, Allow grant bridge, content-hash taint gate, and optional idempotency journal (current repo version: `0.6.2`; registered npm version: `0.6.1`; unpublished repo versions are not npm latest).

`dsh-os-kernel` is a routing and protocol layer, not an OS implementation: it stores no clipboard, opens no window, runs no check, and writes no business files. Modules retain independent services, storage, and tests and remain independently installable and removable.

**Not affiliated with DeepSeek.** DeepSeek and DeepSeek Harness are trademarks of their respective owners. This is an independent community package.

## Install

```sh
dsh plugin --profile web add dsh-os-kernel
```

Zero runtime dependencies, plain ESM, Node.js 22.19+ (or 24.9+).

## What it owns

1. **Descriptor protocol**: `validateDescriptor()` / `normalizeDescriptor()` validate and normalize capability descriptors (`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler`, etc.).
2. **Registry & `KernelService`**: `register`, `list`, `search`, `resolve`, `invoke`, lazy entries, `E_CONFLICT` on collisions, normalized `E_*` error classes, plus `refreshLegacy({ scope })` and `stats()`.
3. **Six gateway verbs**: `os_find` (capability cards), `os_do` (`os.result/v1` execution), `os_request` (requests `cap:<id>` or `cap:<id>:tainted` via `ctx.allow`), `os_observe` (refreshes and caches one-shot approved grants), `os_help` (steps and risks), and `os_status` (modules, `legacy`/`capabilities` counts, health).

## Permission bridge & content-hash taint gate

- **Allow permission bridge**: `cap:<descriptor.id>` (e.g. `cap:act.fs.write`) links `os_request` → `os_observe` (one-shot consumption cached by `subject + id + args fingerprint`, never storing raw args) → `os_do`.
- **Content-hash taint gate**: hashes `text`/`content` from `snip_get`, `seek_resolve`, `trigger_runs`, and `taintToken` results via SHA-256 (in-process registry bounded to 256 digests, no plaintext logged). Writing a registered digest via `act.fs.write` requires both the base Grant and either `cap:act.fs.write:tainted` or a fresh single-use `taintToken` (5-minute TTL); otherwise `os_do` returns `E_DENIED` (`subcode: "grant_required"`). Covers exact-text reuse only and does not replace host provenance or sandboxing.

## Idempotency journal & gateway-only mount

- **Idempotency journal**: `os_do` reuses `idempotencyKey` in memory; setting `stateFile` atomically persists up to 500 `{ argsHash, result }` entries with mode `0600` (raw args are never stored; mismatched args under the same key return `E_CONFLICT`).
- **Gateway-only mount**: `gatewayOnly: true` in a scoped mount (agent preset or `agent.ctx`) hides non-`os_*` tools via `ctx.tools.restrict` while enumerating the global view as `legacy.<tool>` for `os_find`/`os_do`; global mounts fail closed. Older hosts without `schemas`/`get` can pass `legacyTools` explicitly.

## Mount & legacy tools

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // optional: lazily triggered by os_find / os_status
```

`refreshLegacy({ scope })` skips `os_*`, adapts other tools via `fromTool()` into `legacy.<tool>` (descriptors always win over legacy entries and aliases), and normalizes results into `os.result/v1`.

## Boundary

- **Thin kernel**: no business modules and no network access; the only optional persistence is `stateFile`.
- **Independent modules**: the kernel never imports modules, and modules continue working without the kernel.
- **Standalone envelope**: zero runtime dependencies; local `lib/envelope.js` mirrors `os.result/v1`.

## Tests

```sh
cd packages/kernel
node --test
```

## License

MIT.

## DSH Compatibility

- Adapted for **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle and plugin contract, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
