# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可選成本適配器：計費器透傳、本地美元預算帳本與呼叫前門禁（倉庫目前版本：`0.1.1`，npm 已登記版本：`0.1.0`；未發布版本不代表 npm 最新版）。

**本模組是適配器，不是計費器（adapter, not a meter）。** 請按需搭配 `dsh-cost-meter`；`dsh-price`（產品名 **Cost**）只負責本地美元預算與呼叫前門禁（pre-flight gate），**不統計 token、不算單價、不維護消費流水、不發起網路請求**。

> npm 上的 `dsh-cost` 屬於其他專案，因此本模組以 `dsh-price` 發布。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

零第三方執行期相依，無須建置步驟，支援 Node.js 22.19+（或 24.9+）。

## 職責邊界

| 能力 | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| 統計 token、計價與消費帳本 | 是 | **否** |
| 讀取外部計費器摘要 | — | 是（透過 `ctx.costMeter` / `ctx.cost`） |
| 本地美元預算帳本 | 可選內建 | **是**（`ctx.cost`） |
| 呼叫前預算門禁（`E_LIMIT`） | — | **是** |
| 網路 / 遙測 | 各自策略 | **無** |

即使未安裝計費器，`summary()` 會回傳不可用說明，本地預算帳本與門禁仍可正常運作。

## 宿主服務 `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// 超限回傳 { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` 優先讀取 `ctx.costMeter`（略過自身避免遞迴），並從 `dsh-cost-meter` 的 `getState()` 中投影出 `today`、`month`、`total`、`budgetUsed`；異常永不拋出，統一回傳 `{ available: false, reason }`。
- 預算依 `(scope, period)` 唯一儲存（`scope` 支援精確值或 `global`/`*`；`period` 為 `session`/`day`/`month`/`total`）。`check()` 嚴格校驗全部符合預算，任一超限即回傳 `E_LIMIT`；非法參數拋 `E_INVALID_ARGUMENT`。
- 預設純記憶體；傳入 `{ stateFile }` 設定後原子寫入 JSON 檔案（版本 `1`），檔案損毀或不可讀時掛載階段失敗關閉並拋 `E_STATE`。

## Agent 工具

- `cost_summary` — 無參數，回傳 `summary()`。
- `cost_budget_set` — 必填 `limitUsd`，可選 `scope`、`period`。
- `cost_budget_check` — 必填 `estimatedUsd`，可選 `scope`、`spentUsd`、`period`；超限回傳 `{ allowed: false, code: 'E_LIMIT' }`。

## 測試

```sh
cd packages/cost
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
