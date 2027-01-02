# Stage (`dsh-stage`) — Screenshot Storyboard

1. **Display Topology (`stage_topology`)**: Multi-display `workArea` geometry and observed window ids with current `topologyHash`.
2. **Relative Zone Layout (`stage_layout_set`)**: Defining a `0..1` split-screen layout independent of monitor resolution.
3. **Guarded Apply & Undo (`stage_layout_apply` / `stage_undo`)**: Applying a layout with `topologyHash` verification (`stale_topology` guardrail) and reverting in one step.
4. **Live Native Adapter Controls**: `stage_live_topology`, `stage_live_move`, and `stage_live_resize` operating on explicit observed window ids without reading titles.
