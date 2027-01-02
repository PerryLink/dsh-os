# dsh-scene Screenshot Storyboard

1. **Demo Provider Registration**: Calling `context_register_demo` returning `{ provider: 'demo', registered: true, demo: true }`.
2. **Provider Listing**: Calling `context_providers` to inspect active registered providers.
3. **Parallel Snapshot**: Calling `context_snapshot` returning `dsh.context.snapshot/v1` with merged provider payloads and empty `errors`.
