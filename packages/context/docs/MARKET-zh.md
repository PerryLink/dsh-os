# dsh-scene — 面向 DSH 的只读上下文提供者协议

`dsh-scene`（产品名 Context）为 DeepSeek Harness 提供只读上下文提供者注册表与并行快照契约（`ctx.context`），按提供者名称汇总 `app`/`window`/`selection`/`clipboard`/`files` 子集并隔离单点失败，且绝不直接读取操作系统剪贴板。

## 核心亮点

- **并行快照与故障隔离**：所有提供者并发执行，单个失败仅写入 `errors`，不影响其余提供者结果。
- **零 OS 访问边界**：纯协议与合成 `demo` 提供者，无额外系统权限声明，不触碰系统剪贴板。
- **结构化 Agent 工具**：内置 `context_snapshot`、`context_providers`、`context_register_demo`。
- **零外部依赖**：Node.js 22.19+ 纯 ESM，与 DeepSeek 无隶属关系。
