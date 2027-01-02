# dsh-os — Modular AI Agent Runtime OS Suite for DSH

`dsh-os` is a modular, zero-runtime-dependency DSH plugin suite providing auditable action execution, human-in-the-loop approval gates, snapshot backups, canary health checks, context aggregation, and cost budgeting for AI agents.

## Key Highlights

- **Modular by Design**: Every active subpackage is an independent DSH plugin that can be installed standalone or composed together.
- **Zero Third-Party Runtime Dependencies**: Enforced by conformance and version checks for transparent auditing and minimal attack surface.
- **Governance-First Primitives**: Covers action execution (`dsh-act`), approval gating (`dsh-allow`), snapshot diff & restore (`dsh-timecapsule`), canary verification (`dsh-canary`), scene context (`dsh-scene`), and budget control (`dsh-price`).
- **Independent Open Source**: `dsh-os` is an independent community open-source project and is not affiliated with DSH upstream or any third party.

## Best For

- Adding "approve, execute, and roll back" guardrails to production AI agents.
- Unifying multi-provider context snapshots, tool-call cost tracking, and runtime canary checks.
- Incrementally assembling a full Agent OS runtime via standard DSH plugins.

## Quick Start

Install individual subpackages on demand via the DSH CLI, for example:

```bash
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-timecapsule
```

Run repository verification locally:

```bash
pnpm run verify
```
