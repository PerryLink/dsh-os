# Trigger (`dsh-trigger`) — 市场展示文案

## 一句话卖点
面向 DeepSeek Harness 的事件驱动触发织网，内置 `agent` / `fs` / `webhook` 三类真实事件源、去重冷却与全程污染标记传播。

## 核心能力
- **可控事件路由**：通过 `ctx.triggers` 与 7 个 `trigger_*` 工具实现带去重的至少一次触发、条件 DSL、按触发器隔离的 `cooldownMs` 以及 2 KiB 脱敏载荷投影。
- **三类内置事件源**：覆盖 `agent`（`session/event`、`agent/error`、`agent/status`）、`fs`（`ctx.fs.watch` 非递归快照差分，`debounceMs: 300`）与 `webhook`（`POST /os-trigger/<token>`，默认仅回环，支持 HMAC 签名与 `replayWindowMs` 防重放）。
- **污染传播边界**：所有事件源驱动的执行记录与载荷投影均标记 `tainted: true` 与 `taintSource`，仅手动 `trigger_fire` 保持非污染。

## 适用场景
- 在文件变更、Agent 报错或外部 Webhook 到达时自动触发受控响应
- 在保持审计记录轻量（2 KiB 上限）的同时将外部输入污染状态传递给下游策略

## 版本与兼容性
- 仓库当前版本：`0.4.2`（npm 登记版本：`0.4.1`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
