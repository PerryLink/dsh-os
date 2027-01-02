# dsh-act — 面向 DSH 的强类型动作总线与可撤销文件操作

`dsh-act` 为 DeepSeek Harness 提供统一的强类型动作注册表与调用总线（`ctx.act`），内置 `echo`/`now`/`list` 与 `fs.read`/`fs.write`/`fs.list`/`fs.undo`，在单一管线内实现路径白名单约束、Allow 授权校验、污点写入双授权门禁、无写入差异预览与原子撤销。

## 核心亮点

- **统一动作总线**：一次注册 `ActionDescriptor`，同时服务于人类、Agent 与前端。
- **失败关闭授权**：`write` 与 `danger` 动作强制经 `ctx.allow` 校验，污点调用追加 `:tainted` 二次授权。
- **预览与原子撤销**：写入前可零落盘预览行级 diff，写入后返回 5 分钟有效的一次性 `undoToken`。
- **零外部依赖**：纯 ESM，Node.js 22+，与 DeepSeek 无隶属关系。
