# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的升级金丝雀回归检测器（仓库当前版本：`0.4.2`，npm 已登记版本：`0.4.1`；未发布版本不代表 npm 最新版）。

`dsh-canary`（产品名 **Check**）是**升级金丝雀而非更新检查器**：围绕结果（result）、轨迹（trajectory）、成本（cost）与审批（approvals）四个维度对比基线与候选两次成对运行，仅在出现真实回归时使 CI 失败。`check_compare` 保留 `dsh.check.diff/v1` 报告并附加有界 `os.result/v1` 信封；`dsh-check run` 通过 `dsh --profile headless --json` 逐任务执行并输出可对比的 `run-<id>.json`（真实运行器需要 DSH checkout/CLI 与模型密钥；Agent 工具 `check_run` 需 Allow Grant、受预算限制并记录审计）。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

作为 Cordis 插件安装：

```sh
dsh plugin --profile web add dsh-canary
```

支持 Node.js 22.19+（或 24.9+），零第三方运行时依赖。

## CLI 与运行器（Runner）

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

退出码：`0` 表示 `pass`/`warning` 或全部运行任务成功；`1` 表示 `regression` 或至少一个任务失败；`2` 表示参数或输入错误（如缺少 `--dsh-bin`）。

编程调用：

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

超时由运行器接管（先发 `SIGINT`，宽限 5 秒后发 `SIGKILL`），标准输出上限 2 MiB、标准错误上限 64 KiB。

## 安全默认值

- **先获 Grant**：Agent 工具 `check_run` 校验 `check:run`（或 `act:invoke:check.run`）授权，缺失时失败关闭返回 `E_DENIED` 与 `allow_request` 提示。
- **预算限流**：滚动小时上限 `maxRunsPerHour`（默认 10）；配置 `costMeter` 时同时启用 `maxCostUsd`（默认 5），超限返回 `E_LIMIT`。
- **环境变量白名单与可执行校验**：子进程仅继承 `PATH`、`HOME`、`DSH_*`、`NODE_*`（丢弃 `NODE_OPTIONS` 与宿主 API 密钥）；配置 `allowedDshBins` 时强制校验 `dshBin`。
- **审计记录**：每次运行向 `ctx.check.audit()` 追加元数据（保留最近 200 条），永不记录 prompt 原文。

## 对比规则与 JSON 报告

| 维度 | 变化 | 判定 |
| --- | --- | --- |
| result | 任意深度差异或任务缺失 | **regression** |
| trajectory | `errors` 增加 | **regression** |
| trajectory | `steps` 或 `toolCalls` 增幅 **> 20%** | warning |
| cost | `usd` 增幅 **> 25%** | warning |
| approvals | `asked` 或 `rejected` 增加 | warning |

阈值严格大于（恰好 +20% / +25% 不触发警告）；警告不改变退出码，非 flaky 回归返回退出码 `1`。`--json` 输出 `dsh.check.diff/v1`。

## Cordis 插件与 Agent 工具

通过 `cordis.patch.yml` 挂载提供 `ctx.check`（`compare`、`run`、`audit`）：

- `check_compare` — 接收 `old`、`new` 运行对象与可选 `allowFlaky`，返回 `dsh.check.diff/v1` 与 `os.result/v1` 信封（`summaryText`、`regressions`、`warnings`、`next`）。
- `check_run` — 仅在配置 `dshBin` 或注入 `runner` 时注册，强制经由 Allow Grant、预算与审计校验。

## 测试

```sh
cd packages/check
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`）。
