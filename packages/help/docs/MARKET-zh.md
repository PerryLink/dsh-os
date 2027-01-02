# dsh-help — 面向 dsh-os 的只读安装诊断与首次运行向导

`dsh-help`（产品名 Help）提供 `ctx.help` 宿主服务与三个只读 Agent 工具（`help_doctor`、`help_first_run`、`help_install_plan`），用于检查 Node/DSH 版本与 11 个 `dsh-os` 模块状态并生成依赖安全排序的安装建议，绝不执行安装、不写文件、不联网。

## 核心亮点

- **只读诊断**：读取 `ctx` 与 `DSH_VERSION`，输出环境健康状态与缺失模块清单。
- **依赖安全排序**：`installPlan()` 自动去重并确保 `Check` 优先、`Allow` 先于 `Act`。
- **严格零副作用**：不派生进程、不发起网络请求、不改写配置档，返回恒含 `executes: false`。
- **零外部依赖**：Node.js 22.19+ 纯 ESM，与 DeepSeek 无隶属关系。
