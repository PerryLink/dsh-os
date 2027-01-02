# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的升級金絲雀回歸檢測器（倉庫目前版本：`0.4.1`，npm 已登記版本：`0.4.0`；未發布版本不代表 npm 最新版）。

`dsh-canary`（產品名 **Check**）是**升級金絲雀而非更新檢查器**：圍繞結果（result）、軌跡（trajectory）、成本（cost）與審批（approvals）四個維度比對基線與候選兩次成對執行，僅在出現真實回歸時使 CI 失敗。`check_compare` 保留 `dsh.check.diff/v1` 報告並附加有界 `os.result/v1` 信封；`dsh-check run` 透過 `dsh --profile headless --json` 逐任務執行並輸出可比對的 `run-<id>.json`（真實執行器需要 DSH checkout/CLI 與模型金鑰；Agent 工具 `check_run` 須 Allow Grant、受預算限制並記錄稽核）。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

作為 Cordis 外掛安裝：

```sh
dsh plugin --profile web add dsh-canary
```

支援 Node.js 22.19+（或 24.9+），零第三方執行期相依。

## CLI 與執行器（Runner）

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

結束碼：`0` 表示 `pass`/`warning` 或全部執行任務成功；`1` 表示 `regression` 或至少一個任務失敗；`2` 表示參數或輸入錯誤（如缺少 `--dsh-bin`）。

程式化呼叫：

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

逾時由執行器接管（先發 `SIGINT`，寬限 5 秒後發 `SIGKILL`），標準輸出上限 2 MiB、標準錯誤上限 64 KiB。

## 安全預設值

- **先獲 Grant**：Agent 工具 `check_run` 校驗 `check:run`（或 `act:invoke:check.run`）授權，缺失時失敗關閉回傳 `E_DENIED` 與 `allow_request` 提示。
- **預算限流**：滾動小時上限 `maxRunsPerHour`（預設 10）；設定 `costMeter` 時同時啟用 `maxCostUsd`（預設 5），超限回傳 `E_LIMIT`。
- **環境變數白名單與可執行校驗**：子行程僅繼承 `PATH`、`HOME`、`DSH_*`、`NODE_*`（丟棄 `NODE_OPTIONS` 與宿主 API 金鑰）；設定 `allowedDshBins` 時強制校驗 `dshBin`。
- **稽核紀錄**：每次執行向 `ctx.check.audit()` 追加中繼資料（保留最近 200 筆），永不記錄 prompt 原文。

## 比對規則與 JSON 報告

| 維度 | 變化 | 判定 |
| --- | --- | --- |
| result | 任意深度差異或任務缺失 | **regression** |
| trajectory | `errors` 增加 | **regression** |
| trajectory | `steps` 或 `toolCalls` 增幅 **> 20%** | warning |
| cost | `usd` 增幅 **> 25%** | warning |
| approvals | `asked` 或 `rejected` 增加 | warning |

門檻嚴格大於（恰好 +20% / +25% 不觸發警告）；警告不改變結束碼，非 flaky 回歸回傳結束碼 `1`。`--json` 輸出 `dsh.check.diff/v1`。

## Cordis 外掛與 Agent 工具

透過 `cordis.patch.yml` 掛載提供 `ctx.check`（`compare`、`run`、`audit`）：

- `check_compare` — 接收 `old`、`new` 執行物件與可選 `allowFlaky`，回傳 `dsh.check.diff/v1` 與 `os.result/v1` 信封（`summaryText`、`regressions`、`warnings`、`next`）。
- `check_run` — 僅在設定 `dshBin` 或注入 `runner` 時註冊，強制經由 Allow Grant、預算與稽核校驗。

## 測試

```sh
cd packages/check
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`）。
