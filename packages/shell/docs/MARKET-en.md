# OS Shell (`dsh-os-shell`) — Market Copy

## One-Line Pitch
A zero-build web sidebar UI shell for DeepSeek Harness unifying Approvals, Activity, Act, Snip, and Check behind an owner-only HTTP bridge.

## Highlights
- **Five-Tab OS Sidebar**: Ships with Approvals, Activity, Act, Snip, and Check via a hand-written React client bundle (`ui/client.js`).
- **Owner-Only JSON Bridge**: Mounts eight `cache-control: no-store` endpoints on `ctx.webServer` exclusively for the host owner.
- **Human-in-the-Loop Guardrails**: Rejects non-human `by` prefixes and self-approval; runs UI Act invocations strictly as `ui:os-shell` and never mints grants.

## Ideal Use Cases
- Reviewing pending `allow.requests` and inspecting Allow/Act audit activity in the browser
- Searching clipboard history and checking the latest diagnostic status from one panel

## Version & Compatibility
- Current repo version: `0.4.2` (registered npm version: `0.4.1`)
- Adapted for DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`), zero runtime dependencies, MIT license.
