# Trace (`dsh-record`) — 市场展示文案

## 一句话卖点
面向 DeepSeek Harness 的可审计长期记忆治理协议，带出处、置信度冲突保护、无正文墓碑与 `dsh://` 证据引用校验。

## 核心能力
- **可审计记忆治理**：实现 `dsh-memory-protocol/v1`（`trace/1`），支持出处、`ttlMs` 过期、低置信度冲突保护（`trace_confidence_too_low` / `force: true`）与 `sensitivity: 'secret'` 自动脱敏（`[redacted]`）。
- **不可逆遗忘墓碑**：`trace_forget` 彻底清除原文并保留无正文墓碑，防止已遗忘信息在后续会话中回流。
- **生态协同**：内置只读 `dsh-memento` 导入/导出桥（`trace-export-v1`），挂载 `dsh-seek` 时可通过 `verifyRefs` / `refVerifyMode` / `verifyTimeoutMs` 自动校验 `dsh://` 证据引用。

## 适用场景
- 为 Agent 长期记忆建立可追溯、可纠偏、可遗忘的治理账本
- 在 Memento 与 Seek 之间安全校验记忆所依赖的外部证据链接

## 版本与兼容性
- 仓库当前版本：`0.3.2`（npm 登记版本：`0.3.1`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
