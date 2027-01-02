# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 `dsh-os` 模組家族的唯讀安裝診斷與首次執行精靈（倉庫目前版本：`0.1.1`，npm 已登記版本：`0.1.0`；未發布版本不代表 npm 最新版）。

`dsh-help` 提供宿主服務 `ctx.help` 與三個唯讀 Agent 工具。它僅讀取目前的 Cordis 上下文並回傳診斷結果與有序安裝建議，**絕不執行安裝、不啟動子行程、不寫入檔案、不存取網路**。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-help
```

零第三方執行期相依，無需建置步驟，支援 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // 呼叫 ctx.provide('help', service)
// 或透過上下文取得：
const help = ctx.get('help')
```

`apply(ctx)` 回傳服務實例，並在 `ctx.tools` 可用時註冊三個工具；無工具註冊表時服務仍可獨立呼叫。

| 方法 | 回傳結果 |
| --- | --- |
| `doctor()` | Node、DSH 版本（依序讀取 `ctx.get('dshVersion')` 與 `process.env.DSH_VERSION`）、11 個 `dsh-os` 模組安裝狀態與建議指令。 |
| `firstRun()` | 五步快速上手流程，每步附帶可執行指令文字。 |
| `installPlan(modules)` | 依相依順序產生的 `dsh plugin --profile web add ...` 指令清單（支援套件名、產品名或服務名）。 |

## Agent 工具

| 工具 | 參數 | 回傳 |
| --- | --- | --- |
| `help_doctor` | 無 | 環境健康報告、缺失模組清單與安裝建議（僅當 Node 達標且無缺失模組時 `ok: true`）。 |
| `help_first_run` | 無 | 五步快速上手指引（安裝 Check、產生執行日誌、比對差異、安裝 Allow/Act、檢視組合設定）。 |
| `help_install_plan` | `modules: string[]` | 去重且相依安全排序後的指令與說明（`executes: false`，空陣列回傳空計畫與提示，未知名稱拋出 `E_INVALID_ARGUMENT`）。 |

三個工具均為唯讀，回傳無損 JSON 文字。`help_install_plan` 會確保 `Check` 優先、`Allow` 排在 `Act` 之前。

## 職責邊界

- **不執行安裝**：僅輸出指令建議，不衍生任何行程，回傳體恆含 `executes: false`。
- **不存取網路**：不請求 npm 源、外掛市場或更新介面。
- **不寫入使用者資料**：不修改設定檔、憑證、工作階段或磁碟檔案，僅讀取 `ctx` 與 `DSH_VERSION`。
- **無隱藏狀態**：每次呼叫均依目前上下文即時重算。

## 測試

```sh
cd packages/help
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
