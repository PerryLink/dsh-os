# dsh-nest — 面向 DSH 的版本化工作区配置档账本

`dsh-nest`（产品名 Nest）为 DeepSeek Harness 提供版本化工作区配置档账本（`ctx.nest`），统一记录上下文文件、权限预设、环境引用、技能清单与会话默认值，支持 `diff` 预览与 `global` → 工作区一步继承。

## 核心亮点

- **乐观版本控制**：每次写入整体替换并递增 `version`，过期版本返回 `E_VERSION` 防止覆盖冲突。
- **一步继承与预览**：`resolve()` 无副作用合并 `global` 与工作区配置；`diff()` 预先校验并展示字段变更。
- **可选原子落盘**：传入 `stateFile` 即以 `0600` 权限原子写入明文 JSON 快照，损坏时抛 `E_STATE_INVALID`。
- **零外部依赖**：纯 ESM，Node.js 22.19+，与 DeepSeek 无隶属关系。
