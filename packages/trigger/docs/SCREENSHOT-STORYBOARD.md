# Trigger (`dsh-trigger`) — Screenshot Storyboard

1. **Trigger Registration (`trigger_register`)**: Registering a rule matching `agent/error` with a condition DSL and `cooldownMs: 5000`.
2. **Event Sources Panel (`trigger_sources`)**: Status overview of `agent`, `fs` (`debounceMs: 300`), and loopback-only `webhook` sources.
3. **Run Audit & Redacted Payload (`trigger_runs`)**: Recent runs showing `tainted: true`, `taintSource`, display `path`, and 2 KiB-bounded redacted payload projection.
4. **Webhook Security Guardrails**: HMAC `x-dsh-trigger-signature-256` verification and `replayWindowMs` replay rejection.
