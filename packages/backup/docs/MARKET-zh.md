# dsh-timecapsule — 面向 DSH 的只读白名单快照清单与恢复计划工具

`dsh-timecapsule`（产品名 Backup）为 DeepSeek Harness 提供只读文件系统元数据快照清单、双快照差异对比与零写入恢复计划（`ctx.backup`），内置 `allowedRoots` 约束、默认敏感路径排除与不可逾越的硬上限。

## 核心亮点

- **纯只读零写入**：只记录清单与计算恢复计划（`execute: false`），绝不复制、删除或改写目标文件。
- **敏感路径默认排除**：自动排除 `.ssh`、`.env*`、`credentials*`、`*.pem`/`*.key`、`id_rsa*`、`.git`、`node_modules`。
- **硬上限与审计**：默认限制 10,000 文件 / 100 MiB 总量 / 10 MiB 单文件，并留存不含文件名的审计记录。
- **零外部依赖**：Node.js 22.19+ 纯 ESM，与 DeepSeek 无隶属关系。
