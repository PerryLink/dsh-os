# dsh-os — 面向 DSH 的 AI Agent 运行时操作系统套件

`dsh-os` 是一套模块化、零第三方运行时依赖的 DSH 插件生态仓库，为 AI Agent 提供可审计的动作执行、人类审批门控、快照备份、健康巡检、上下文聚合、成本预算与可观测性能力。

## 核心亮点

- **全栈模块化**：每个子包均为独立可按需安装的 DSH 插件，支持单包启用或组合编排。
- **零外部运行时依赖**：严格遵循 DSH 插件规范与一致性门禁，单文件/精简结构易于审计。
- **治理优先**：涵盖动作执行（`dsh-act`）、审批门控（`dsh-allow`）、快照回滚（`dsh-timecapsule`）、发布巡检（`dsh-canary`）、上下文汇聚（`dsh-scene`）与预算控制（`dsh-price`）等核心治理环节。
- **独立开源声明**：`dsh-os` 为独立社区开源项目，与 DSH 官方或任何第三方无隶属关系。

## 适用场景

- 为生产环境中的 AI Agent 增加“先审批、再执行、可回滚”的安全护栏。
- 统一管理多来源上下文快照、工具调用成本与运行期自检。
- 在企业或个人工作站中以插件方式逐步装配完整的 Agent OS 运行时。

## 快速开始

使用 DSH CLI 按需安装具体子包，例如：

```bash
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-timecapsule
```

仓库本地验证：

```bash
pnpm run verify
```
