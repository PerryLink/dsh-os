# dsh-timecapsule — Read-Only Allowlisted Snapshot Manifests & Restore Plans for DSH

`dsh-timecapsule` (Backup) provides read-only filesystem metadata snapshot manifests, manifest diffing, and zero-write restore plans (`ctx.backup`) for DeepSeek Harness with `allowedRoots` confinement, default sensitive exclusions, and non-raisable hard caps.

## Key Highlights

- **Strictly Read-Only**: Computes manifests and restore plans (`execute: false`) without copying, deleting, or writing files.
- **Default Sensitive Exclusions**: Prunes `.ssh`, `.env*`, `credentials*`, `*.pem`/`*.key`, `id_rsa*`, `.git`, and `node_modules` by default.
- **Hard Caps & Audit**: Enforces 10,000 files / 100 MiB total / 10 MiB per-file hard caps and filename-free audit logs.
- **Zero Runtime Dependencies**: Plain ESM for Node.js 22.19+; independent open-source package not affiliated with DeepSeek.
