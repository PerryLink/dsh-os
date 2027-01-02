# dsh-os-kernel — 面向 dsh-os 的薄能力内核与安全网关

`dsh-os-kernel` 是 `dsh-os` 生态的薄能力内核（`ctx.kernel`），提供能力描述符协议、注册表、旧工具桥接、六个 `os_*` 网关动词、Allow 权限桥、内容哈希污点门与可选幂等日志，不耦合任何业务模块。

## 核心亮点

- **统一网关动词**：通过 `os_find`、`os_do`、`os_request`、`os_observe`、`os_help`、`os_status` 统一发现、授权与执行能力。
- **Allow 权限桥与污点门**：使用 `cap:<id>` 与 SHA-256 内容哈希门禁（`cap:act.fs.write:tainted` / `taintToken`）抬高提示注入重放成本。
- **幂等日志与仅网关模式**：支持 `stateFile` 原子持久化（`0600`）与作用域内 `gatewayOnly: true` 工具收敛。
- **零外部依赖**：纯 ESM，Node.js 22.19+，与 DeepSeek 无隶属关系。
