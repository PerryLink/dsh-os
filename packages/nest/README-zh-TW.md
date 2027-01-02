# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的版本化工作區設定檔帳本：統一記錄上下文、權限預設、環境參照與工作階段預設值（倉庫目前版本：`0.1.2`，npm 已登記版本：`0.1.1`；未發布版本不代表 npm 最新版）。

**本模組定位為已驗證的版本化設定檔帳本（ledger），而非執行期策略執行器。** 它支援版本化存取、`diff` 變更預覽與一步繼承解析（`global` → 工作區）；尚不從磁碟自動探索 `nest.profile.yml`，也不直接向 DSH 工作階段、沙箱或環境變數下發設定。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-nest
```

純 ESM，零第三方執行期相依，支援 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// 或獨立實例化（可選 stateFile 持久化）：
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // 僅讀取，合併 global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // 預覽欄位變化，不寫入
```

提供 `set`、`get`、`list`、`resolve`、`diff`、`remove` 六個方法；未傳入 `stateFile` 時所有資料僅儲存在行程記憶體中。

## 設定檔模式與繼承

- **欄位驗證**：支援 `path`（規範化絕對路徑或 `"global"`）、`title`、`contextFiles`、`permissionPreset`、`envProfile`（參照識別碼，不存明文金鑰）、`defaults`（`{ model?, reasoning? }`）、`skills`、`lifecycle`（`{ ttlDays?, archiveAfterDays? }`）、`owners` 與 `version`（≥ 1 整數）。相對路徑、NUL 字元、未知欄位或負天數均拋出帶穩定 `code` 的錯誤。
- **一步繼承（`resolve`）**：`GLOBAL`（`"global"`）作為基礎檔，純量欄位由工作區覆寫，`contextFiles`/`skills`/`owners` 依全域優先去重求聯集，`defaults`/`lifecycle` 淺合併；若兩者皆不存在則拋出 `E_NOT_FOUND`。

## 版本控制、差異預覽與持久化

- **樂觀版本控制**：新檔預設 `version: 1`，每次 `set()` 整體取代記錄並遞增 1 步；過期或不合法版本拋出 `E_VERSION` 且原記錄不變。
- **`diff(path, patch)`**：依 `set()` 同等規則驗證並規範化輸入，回傳 `{ path, created, hasChanges, changes, current, next }` 而不寫入。
- **原子持久化**：設定 `stateFile` 後，每次變更經暫存檔 + `rename` 以 `0600` 權限原子落盤（父目錄 `0700`），內容為明文未加密 JSON；快照損壞時拋出 `E_STATE_INVALID`。

## Agent 工具

| 工具 | 參數 | 回傳 |
| --- | --- | --- |
| `nest_set` | `path`（必填）、`profile`（必填物件） | `{ profile }` |
| `nest_get` | `path`（必填） | `{ profile }`（不存在拋出 `E_NOT_FOUND`） |
| `nest_list` | 無 | `{ profiles }` |
| `nest_diff` | `path`（必填）、`patch` | `diff()` 結果 |
| `nest_remove` | `path`（必填） | `{ path, removed }` |

所有工具均接受 `"global"`，且僅操作 Nest 帳本，不改動工作區檔案、授權或環境變數。

## 職責邊界

- 不掃描 `nest.profile.yml` 或監聽檔案系統；不執行沙箱/權限強制；不呼叫 Root、Allow 或 Check；無網路 I/O、背景計時器、加密或多機同步。

## 測試與授權條款

```sh
cd packages/nest
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
