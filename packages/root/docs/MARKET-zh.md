# Root (`dsh-runtime-env`) — 市场展示文案

## 一句话卖点
面向 DeepSeek Harness 的命名、可继承、可解释环境配置台账，绝不读写 `process.env`，让多套运行环境与敏感键隔离一目了然。

## 核心能力
- **命名环境配置与继承**：通过 `ctx.env` 与 5 个 `root_*` 工具管理多套环境（`vars`、`secretRefs`、`proxy`、`pathPrepend`、`deny`）。
- **逐键来源可解释**：`resolve()` 与 `explain()` 清晰还原每个变量的来源层、覆盖链与拒绝原因，且不泄露被拒键的值。
- **最小权限与零注入**：按 `user < workspace < agent` 分层上限控制可见性，`root_set` 始终以 `agent` 信任级别落盘，可选 `stateFile` 原子持久化（`0600`）。

## 适用场景
- 多项目、多环境配置对比与审计
- 在不改动宿主进程与 `.env` 的前提下为 Agent 提供可解释的环境视图
- 阻止敏感凭据被误写入明文变量（自动筛选并提示改用 `secretRefs`）

## 版本与兼容性
- 仓库当前版本：`0.1.3`（npm 登记版本：`0.1.2`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
