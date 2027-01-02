# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可选成本适配器：计费器透传、本地美元预算账本与调用前门禁（仓库当前版本：`0.1.2`，npm 已登记版本：`0.1.1`；未发布版本不代表 npm 最新版）。

**本模块是适配器，不是计费器（adapter, not a meter）。** 请按需搭配 `dsh-cost-meter`；`dsh-price`（产品名 **Cost**）只负责本地美元预算与调用前门禁（pre-flight gate），**不统计 token、不算单价、不维护消费流水、不发起网络请求**。

> npm 上的 `dsh-cost` 属于其他项目，因此本模块以 `dsh-price` 发布。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

零第三方运行时依赖，无需构建步骤，支持 Node.js 22.19+（或 24.9+）。

## 职责边界

| 能力 | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| 统计 token、计价与消费账本 | 是 | **否** |
| 读取外部计费器摘要 | — | 是（通过 `ctx.costMeter` / `ctx.cost`） |
| 本地美元预算账本 | 可选内置 | **是**（`ctx.cost`） |
| 调用前预算门禁（`E_LIMIT`） | — | **是** |
| 网络 / 遥测 | 各自策略 | **无** |

即使未安装计费器，`summary()` 会返回不可用说明，本地预算账本与门禁仍可正常工作。

## 宿主服务 `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// 超限返回 { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` 优先读取 `ctx.costMeter`（跳过自身避免递归），并从 `dsh-cost-meter` 的 `getState()` 中投影出 `today`、`month`、`total`、`budgetUsed`；异常永不抛出，统一返回 `{ available: false, reason }`。
- 预算按 `(scope, period)` 唯一存储（`scope` 支持精确值或 `global`/`*`；`period` 为 `session`/`day`/`month`/`total`）。`check()` 严格校验全部匹配预算，任一超限即返回 `E_LIMIT`；非法参数抛 `E_INVALID_ARGUMENT`。
- 默认纯内存；传入 `{ stateFile }` 配置后原子写入 JSON 文件（版本 `1`），文件损坏或不可读时挂载阶段失败关闭并抛 `E_STATE`。

## Agent 工具

- `cost_summary` — 无参数，返回 `summary()`。
- `cost_budget_set` — 必填 `limitUsd`，可选 `scope`、`period`。
- `cost_budget_check` — 必填 `estimatedUsd`，可选 `scope`、`spentUsd`、`period`；超限返回 `{ allowed: false, code: 'E_LIMIT' }`。

## 测试

```sh
cd packages/cost
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
