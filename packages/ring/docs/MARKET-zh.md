# dsh-ring — 面向 DSH 的审批 SLA、升级与不可变审计回执模块

`dsh-ring`（产品名 Ring）为 DeepSeek Harness 提供审批 SLA 状态机（`t0`–`t3` 升级阶梯与 60 分钟过期）、不可变审计回执与按需启用且受 Allow `ring:notify` Grant 门控的 webhook/ntfy/console 外发（`ctx.ring`），默认完全离线且不支持远程审批。

## 核心亮点

- **默认离线与 Grant 门控**：默认不启用渠道、不联网；外发前严格校验 `ring:notify` Grant，缺权时写 `blocked` 回执或返回 `E_DENIED`。
- **完整 SLA 状态机**：支持 `raise`、`tick`、`ack`、`escalate`、`resolve`，每次 `tick` 最多补发一条最高到期级别升级。
- **不可变审计回执**：冻结追加记录 `delivery`/`blocked`/`escalation`/`ack`/`decision`/`expiry`，附稳定 `dedupeKey`。
- **零外部依赖**：纯 ESM，Node.js 22.19+，与 DeepSeek 无隶属关系。
