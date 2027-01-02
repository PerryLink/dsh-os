# dsh-canary — 面向 DSH 的升级金丝雀回归检测器

`dsh-canary`（产品名 Check）为 DeepSeek Harness 提供基线/候选成对运行的四维回归检测（结果、轨迹、成本、审批）与 CLI/Cordis 集成，帮助团队在升级 DSH、模型或插件时仅对真实回归阻断 CI。

## 核心亮点

- **四维成对对比**：覆盖 `result`、`trajectory`、`cost`、`approvals`，支持 `--allow-flaky` 标注已知波动任务。
- **可控无头运行器**：`dsh-check run` 按任务运行 `dsh --profile headless --json`，自带 `SIGINT -> SIGKILL` 超时与输出上限。
- **安全门控**：Agent 工具 `check_run` 强制 Allow Grant、小时次数/预算上限、环境变量白名单与无 prompt 审计。
- **零外部依赖**：Node.js 22.19+ 纯 ESM，与 DeepSeek 无隶属关系。
