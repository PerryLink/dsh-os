# dsh-allow — 面向 DSH 的可撤销能力授权与审计权限中心

`dsh-allow` 为 DeepSeek Harness 提供两步式审批协议与可撤销能力授权中心（`ctx.allow`）：模型仅可发起待审批请求，人类审批后原子生成带次数预算的 `Grant`，并支持 `fsync` 原子落盘与审计事件留存。

## 核心亮点

- **两步式人机审批**：默认仅暴露 `allow_check`/`allow_request`/`allow_wait`/`allow_requests`，杜绝模型自批。
- **单次预算防重放**：默认 1 次使用预算，校验通过时原子扣减，耗尽即转为 `used`。
- **原子持久化与审计**：支持 `0600` 临时文件 + `fsync` + `rename` 持久化及分级审计留存。
- **零外部依赖**：Node.js 22+ 纯 ESM，与 DeepSeek 无隶属关系。
