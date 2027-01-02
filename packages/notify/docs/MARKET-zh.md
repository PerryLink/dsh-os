# dsh-buzz — 面向 DSH 的通知渠道注册表与本地投递台账

`dsh-buzz`（产品名 Notify）为 DeepSeek Harness 提供通知渠道注册表、路由分发、全局 `dedupeKey` 去重与不可变本地投递台账（`ctx.notify`）。当前仅含路由与台账，不内置真实外发渠道，数据不出进程。

## 核心亮点

- **统一渠道注册与路由**：通过 `registerChannel()` 注册适配器，`send()` 按规则路由并冻结记录 `{ id, channel, ok, error, at }`。
- **全局去重窗口**：支持 `dedupeKey` 与可配置 `dedupeWindowMs`（默认 5 分钟），避免重复告警风暴。
- **安全异常隔离**：适配器抛错仅记录进台账而不中断调用，仅路由或参数错误返回标准错误码。
- **零外部依赖**：纯 ESM，Node.js 22.19+，与 DeepSeek 无隶属关系。
