# dsh-price — 面向 DSH 的成本适配器与本地美元预算门禁

`dsh-price`（产品名 Cost）是面向 DeepSeek Harness 的可选成本适配器（`ctx.cost`）：透传 `dsh-cost-meter` 计费摘要，并提供本地美元预算账本与调用前预算门禁（`E_LIMIT`），不统计 token、不发起网络请求。

## 核心亮点

- **明确边界**：专注本地预算与调用前门禁，不重复实现计费器，可独立或搭配 `dsh-cost-meter` 运行。
- **多周期预算**：支持按 `(scope, period)` 设定 `session`/`day`/`month`/`total` 美元上限，全局与精确作用域叠加校验。
- **原子持久化**：可选 `{ stateFile }` 原子 JSON 落盘，文件损坏时挂载阶段失败关闭（`E_STATE`）。
- **零外部依赖**：Node.js 22.19+ 纯 ESM，与 DeepSeek 无隶属关系。
