# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

一套面向 **DeepSeek Harness 的 OS 级原语**：11 个核心模块（Act、Allow、Snip、Check、Nest、Trigger、Seek、Trace、Stage、Ring、Root）、5 个可选模块（Help、Context、Cost、Backup、Notify），外加一层薄契约、一个可选 UI 外壳、一个目录 CLI 与一个只含依赖的 kit。

这些模块保持小而独立：一个 Host 服务、≤6 个 agent 工具、零运行时依赖、独立 semver、无跨模块导入。契约（`dsh-os-contract`）与可选外壳是唯一的共享层；kit 不含业务代码。全部 23 个子包已对齐 **DeepSeek Harness `0.4.1-alpha.1`**（支持默认 PTC `run_code` 模式下的只读 `isConcurrencySafe` 并发编排与严格 `output.schema`，同时兼容 `0.4.0-rc.1`）。

<!-- automd:compat -->
> **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1`）· Node.js `^24.22.3 || >=26.13.1` · 协议 `MIT` · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

> **与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 是其各自所有者的商标。这些是独立的社区包，以 MIT 许可发布。

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os 主图" width="720">
</p>

![dsh-os 结构流程图](docs/assets/dsh-os-flow-v5-light.svg)

![dsh-os 演示动画](docs/assets/dsh-os-demo.gif)

[![终端卡片：dsh-check 输出 "Check REGRESSION" 并以 1 退出](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**10 分钟可跑：** [`examples/os-kit`](examples/os-kit/README.md) 包含两个零依赖演示——Allow + Act + Snip（拒绝 → 30 分钟 Grant → 放行 → 撤销 → 拒绝）以及 Check 回归闸门。`node examples/os-kit/demo.mjs` 无需安装或发布任何包（推荐 Node `^24.22.3 || >=26.13.1`）。

**文档：** [快速开始](docs/quickstart.md) ·
[AI 手册](docs/ai-handbook.md) ·
[真实模型评测](docs/eval-real.md)（10 场景，19/20） ·
[Web 审批桥接](docs/presets/web-approval.md) ·
[架构 0.3](docs/architecture-0.3.md) ·
[AI 能力卡片](docs/ai-capability-cards.md) ·
[验证计划](docs/validation/PLAN.md) ·
[验证状态](docs/validation/STATUS.md) ·
[本地冒烟（0.2.0）](docs/validation/SMOKE.md) ·
[实践配方](docs/recipes/)（CI 闸门、agent 写入、剪贴板） ·
[故障排查](docs/troubleshooting.md)。

## 包清单

| 产品 | 包名 | 状态 | 设计 / 说明 |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0（一次审批证明） | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0（一次性 Grant） | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0（捕获 + 污点标记） | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0（运行器 + 信封） | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0（载荷 + 污点标记） | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0（追踪 + 污点标记） | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0（memento + 引用校验） | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0（macOS/Windows 适配器） | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0（Grant 门控投递） | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 可选 | 安装诊断 / 首次运行 |
| **Context** | `dsh-scene` | 0.1.0 可选 | 上下文提供者协议 |
| **Cost** | `dsh-price` | 0.1.0 可选 | `dsh-cost-meter` 适配器 |
| **Backup** | `dsh-timecapsule` | 0.2.0 可选 | 白名单快照 / 恢复计划 |
| **Notify** | `dsh-buzz` | 0.1.0 可选 | 渠道注册表 / 注意力路由器 |
| **Shell** | `dsh-os-shell` | 0.4.0 可选 | 防注入审批与活动面板 |
| **CLI** | `dsh-os-cli` | 0.2.0 工具 | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 库 | result/error/handle 协议 |
| **Kit** | `dsh-os-kit` | 0.10.0 元聚合包 | 安装 6 个最新模块 |
| **Kernel** | `dsh-os-kernel` | 0.6.0 核心 | 简洁的一次审批桥接 |
| **MCP** | `dsh-os-mcp` | 0.2.0 工具 | 默认只读 + 写审批路径 |
| **A2A** | `dsh-os-a2a` | 0.1.0 工具 | agent card + 任务协议原型 |

**所有包均为无作用域（unscoped）包名。** 当精确裸名已被占用或被 npm 名称相似性规则拦截时，包采用相近的裸名：**Check → `dsh-canary`**、**Root → `dsh-runtime-env`**、**Trace → `dsh-record`**、**Context → `dsh-scene`**、**Cost → `dsh-price`**、**Backup → `dsh-timecapsule`**、**Notify → `dsh-buzz`**。产品名仍保持 Check/Root/Trace/Context/Cost/Backup/Notify。

## 安装

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## 仓库结构

```
packages/    每个原语一个 npm 包
examples/    零依赖可运行演示
docs/        设计说明与实现契约
scripts/     脚手架、测试与发布辅助脚本
```

## 当前状态

23 个包均提供 0.1.x–0.4.x MVP：服务、agent 工具、测试与包清单（视适用情况为库或 CLI）。0.2.0 加入了真实适配器；0.3.0 加入了内核 + 权限请求流 + Act 文件系统动作 + 人类监督：Check 无头运行器、Snip 剪贴板捕获、Trigger agent/fs/webhook 事件源、Seek locator/memento 提供者、Stage macOS/Windows 窗口、Trace memento 适配器、Ring webhook/ntfy/console 渠道以及 React 外壳。0.4.0 加入了按次/预算限次 Grant（Allow 0.4）、内核旧工具桥接、MCP 写审批、更安全的 Check 运行以及四模块 `dsh-os-kit` 0.4。`node scripts/test-all.mjs` 运行 21 个测试套件；`npm run verify` 运行完整的四门禁发布检查。可安装项与已知限制详见 [0.4 发布说明](docs/community/release-notes-0.4.md)。

## 开发

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI 与发布

CI（`.github/workflows/ci.yml`）在启用了 npm 缓存的 Node 24 / 26 基线上运行，并按顺序执行四道门禁：

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` 对每个 `packages/*` 运行 `npm pack --dry-run --json`，若压缩包缺少 `package.json`、`index.js`、`cordis.patch.yml`、`README.md` 或 `LICENSE` 则失败。
- `check-versions` 会在 `version` 无效、`engines.dsh` 缺少上界、`publishConfig.registry` 不是 npmjs 或 `dependencies` 非空时失败。

在本地运行 `npm run verify` 会执行包含包测试在内的同一套检查顺序。

发布**永不自动执行**。`.github/workflows/release.yml` 仅支持 `workflow_dispatch`：接收逗号分隔的 `package` 输入（例如目录名 `act,allow` 或 npm 包名 `dsh-act`），在 Node 24 上执行同一套门禁，然后仅对所选包执行 `npm pack` 并将压缩包上传为构建产物。发布是由维护者手动完成的步骤：需要仓库密钥 `NPM_TOKEN`（仅允许发布 `dsh-*` 的细粒度 npm token）、受审批保护的发布环境，以及对已审阅压缩包显式执行 `npm publish`。该工作流从不运行 `npm publish`。

## 社区 / 验证

- **提交材料包（已准备，未发送）：** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) —— 仅包含一个条目（`dsh-allow`）；[dsh-market 就绪检查](docs/community/dsh-market.md) —— 等待 awesome 合并。[launch.md](docs/community/launch.md) 作为历史记录保留。
- **0.4 发布说明：** [中文 / English](docs/community/release-notes-0.4.md)。
- **验证进度：** [STATUS](docs/validation/STATUS.md) —— 截至 2026-11-21 为 **0/10 设计伙伴访谈、0/3 外部活跃安装、0/1 Check POC**；维护者冒烟测试单独记录于 [SMOKE.md](docs/validation/SMOKE.md)。无编造数据。
- **官方 Discussions 展示帖：** **未发布** —— 属于由用户主动中止的操作。当前唯一活跃路径为 awesome → dsh-market。
- **上游 RFC（建议，非强制要求）：** [`ctx.actions`](docs/rfcs/ctx-actions.md)、[`ctx.grant`](docs/rfcs/ctx-grant.md)、[`ctx.triggers`](docs/rfcs/ctx-triggers.md)。
- **遥测：** [docs/telemetry.md](docs/telemetry.md) —— 默认关闭；默认运行时不包含任何遥测或网络代码。
- **参与贡献：** [CONTRIBUTING.md](CONTRIBUTING.md)、[issue 模板](.github/ISSUE_TEMPLATE/) 与 [pull request 模板](.github/PULL_REQUEST_TEMPLATE.md)。
- **与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 是其各自所有者的商标。

## 许可证

MIT。
