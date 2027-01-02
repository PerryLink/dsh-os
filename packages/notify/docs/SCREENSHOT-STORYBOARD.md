# dsh-buzz Screenshot Storyboard

1. **Channel Registration (`notify_channels`)**: Listing registered adapter names in registration order.
2. **Routed Delivery & Dedupe (`notify_send`)**: First call returning `{ delivery, deduped: false }`, second call with the same `dedupeKey` returning `{ delivery, deduped: true }`.
3. **Immutable History (`notify_history`)**: Newest-first delivery ledger showing `{ id, channel, ok, error, at }` including recorded adapter failures.
