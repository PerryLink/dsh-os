# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的唯讀白名單檔案系統快照清單與還原計畫產生器（倉庫目前版本：`0.2.2`，npm 已登記版本：`0.2.1`；未發布版本不代表 npm 最新版）。

`dsh-timecapsule`（產品名 **Backup**）是一個**唯讀清點與計畫工具，而非備份執行引擎**：它記錄檔案中繼資料清單、比對兩份清單並輸出還原計畫（將新增、覆寫或刪除哪些路徑），**從不複製、移動、刪除或寫入目標目錄**。所有快照根目錄與還原目標皆須位於 `allowedRoots` 之內，預設排除敏感路徑，硬上限不可被呼叫端提高，並記錄不含檔名的快照稽核日誌。

> npm 上的 `dsh-backup` 屬於其他專案；本模組以 `dsh-timecapsule` 發布。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-timecapsule
```

透過 `cordis.patch.yml` 掛載並提供 `ctx.backup`。零第三方執行期相依，支援 Node.js 22.19+（或 24.9+），無須建置步驟。

## 宿主服務與設定

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // 預設 [process.cwd()]
  maxFiles: 10_000,               // 硬上限 10,000
  maxBytes: 100 * 1024 * 1024,    // 硬上限 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // 硬上限 10 MiB
  excludeSensitive: true,         // 預設排除敏感路徑
  exclude: ['**/*.tmp'],          // 追加排除規則
  hash: 'sha256',                 // 可選，預設不讀取檔案內容
})
```

`ctx.get('backup')` 提供 `snapshot`、`list`、`get`、`audit`、`diff`、`planRestore`、`forget` 方法。快照帳本與稽核紀錄僅保存於行程記憶體中。

## 快照、比對與還原計畫

- `snapshot({ root, include?, exclude? })` — 遞迴讀取中繼資料，產生 `dsh.backup.snapshot/v1` 清單（依 POSIX 相對路徑排序，記錄符號連結目標但不跟隨，略過特殊檔案）。
- `diff(idA, idB)` — 依相對路徑 `rel` 比較兩份清單，回傳 `added`、`removed`、`changed` 及欄位變化詳情；不寫入任何檔案。
- `planRestore(id, { target })` — 產生唯讀 `dsh.backup.plan/v1`（`execute: false`），列出 `add`、`overwrite`、`delete` 絕對路徑；目標目錄不存在時視同空目錄且不建立目錄。
- `audit(count?)` — 回傳最近最多 200 筆快照稽核紀錄（不含檔案路徑或檔名清單）。

## 路徑安全、敏感排除與硬上限

- `root` 與 `target` 必須為絕對路徑，禁止 `..` 與 NUL 位元組，經 `realpath` 校驗位於 `allowedRoots` 內；系統根目錄 `/` 與使用者家目錄永不允許作為根目錄或目標（`E_FORBIDDEN_ROOT`）。
- 預設排除敏感與雜訊路徑：`**/.ssh`、`**/.env*`、`**/credentials*`、`**/*.pem`、`**/*.key`、`**/id_rsa*`、`**/.git`、`**/node_modules`（Agent 工具無法關閉）。
- 硬上限：`maxFiles` 10,000（含一般檔案與符號連結）、`maxBytes` 100 MiB、`maxFileBytes` 10 MiB；超出即失敗關閉回傳 `E_LIMIT`。

## Agent 工具與錯誤碼

| 工具 | 參數 | 回傳值 |
| --- | --- | --- |
| `backup_snapshot` | `root`（必填）、`include?`、`exclude?` | 快照清單 |
| `backup_diff` | `idA`、`idB`（必填） | `diff()` 報告 |
| `backup_plan_restore` | `id`、`target`（必填） | `planRestore()` 報告 |

錯誤碼：`E_INVALID_ARGUMENT`、`E_NOT_FOUND`、`E_LIMIT`、`E_OUTSIDE_ROOT`、`E_FORBIDDEN_ROOT`、`E_UNAVAILABLE`。

## 測試

```sh
cd packages/backup
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
