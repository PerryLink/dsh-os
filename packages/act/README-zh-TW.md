# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的強型別動作註冊表與 Agent 動作匯流排（倉庫目前版本：`0.7.2`，npm 已登記版本：`0.7.1`；未發布版本不代表 npm 最新版）。

`dsh-act` 是**動作匯流排（action bus）**而非倉庫任務執行器：外掛只需註冊一次強型別的 `ActionDescriptor`，人類、Agent 與前端即可透過同一註冊表與同一套授權校驗、預覽（preview）及復原（undo）管線呼叫相同動作。內建動作相容 `echo` / `now` / `list`，並提供 `fs.read` / `fs.write` / `fs.list` / `fs.undo` 四個檔案系統動作，以及污點寫入雙授權門禁與有界 `os.result/v1` 回傳信封。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-act
```

純 ESM，支援 Node.js 22+，零第三方執行期相依，無須建置步驟。

## 設定

掛載外掛時可傳入可選設定物件：

```js
apply(ctx, {
  workdir: '/home/me/project', // 絕對路徑白名單根目錄，預設 process.cwd()
  maxReadBytes: 256 * 1024,    // 預設 256 KiB
  maxWriteBytes: 1024 * 1024,  // 預設 1 MiB
})
```

`workdir` 在掛載時經由 `realpath` 規範化，且必須為已存在的目錄；所有檔案系統動作皆受限於該目錄樹內。

## 內建動作

| id | 風險 | 參數 | 回傳值 |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id、title、risk、description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` 輸出受 `maxReadBytes`（預設 256 KiB）限制，單次呼叫的 `maxBytes` 僅能降低上限，不可提高。
- `fs.write` 透過同目錄暫存檔寫入並原子重新命名（rename），超出 `maxWriteBytes` 回傳 `E_TOO_LARGE`；污點呼叫另須 `:tainted` 授權。
- `fs.list` 回傳絕對路徑，`limit` 預設 200、上限 1000；`recursive: true` 僅遞迴真實子目錄，不跟隨符號連結。
- `act_list` 回傳每個動作的 `risk`，方便呼叫端提前判斷是否需要申請 Grant。

## 路徑安全

每個 `path` 參數皆須滿足以下全部條件：

1. 必須為絕對路徑（相對路徑回傳 `E_PATH`）。
2. 不得包含 NUL 位元組與 `..` 路徑段。
3. 經 `realpath` 規範化後位於 `workdir` 之下；新建檔案時對最深已存在父目錄做規範化。
4. 目標或父目錄若為逃逸出 `workdir` 的符號連結，直接以 `E_PATH_OUTSIDE` 拒絕。

本機制屬於路徑約束（containment），而非作業系統級沙箱；它確保經由 `Act` 發起的動作通過校驗，但無法阻止同行程內其他外掛直接呼叫 `node:fs`。

## 授權（Grants）

`read` 類動作直接執行；`write` 與 `danger` 類動作會先向可選的 `Allow` 服務發起校驗：

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

若 `Allow` 服務缺失、校驗拋錯、結果非允許或缺少 `subject`，`invoke()` 預設失敗關閉（fail closed），回傳 `grant_required` 且不執行動作；若 `Allow` 暴露 `request` 方法，拒絕結果會附帶 `allow_request` 提示。

## 污點寫入（Tainted writes）

當呼叫端或宿主設定 `meta.tainted === true` 或傳入非空 `meta.taintToken`（例如來自 `snip_get`）時，`invoke()` 依序執行兩次授權校驗：

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

任一授權缺失皆回傳 `grant_required` 並標註缺失的 `capability`（污點拒絕額外攜帶 `tainted: true` 與 `allow_request` 提示）。`preview: true` 在授權校驗之前執行且不寫入磁碟。該機制為最小化雙授權門禁，並非完整污點追蹤。

## 預覽（Preview）

寫入前可在不申請授權、不觸碰磁碟的前提下預覽行級差異：

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

預覽會校驗路徑、文字與位元組上限並計算行級 diff，不會建立、寫入或重新命名任何檔案。

## 復原（Undo）

成功的 `fs.write` 會回傳一次性 `undoToken`：

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- 既有檔案會原子恢復原內容；新建檔案則會移除該檔案。
- 權杖為隨機 UUID，有效期 5 分鐘，僅存於記憶體（最多 16 筆 / 單筆上限 1 MiB）。
- 復原前會重新校驗路徑並比對檔案雜湊；若期間遭外部修改，回傳 `E_UNDO_STALE` 且不動檔案。

## 服務 API

外掛透過 `ctx.provide('act', ...)` 暴露 `ctx.act`：

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

常見檔案系統錯誤碼：`E_INVALID_ARGUMENT`、`E_PATH`、`E_PATH_OUTSIDE`、`E_TOO_LARGE`、`E_NOT_FILE`、`E_NOT_DIR`、`E_NOT_FOUND`、`E_UNDO_TOKEN`、`E_UNDO_STALE`、`E_WORKDIR`。

## Agent 工具

- `act_list` — 唯讀；可選 `query` 參數，回傳 `os.result/v1` 信封（`summary`/`page`/`next`）及相容的 `actions` 陣列。
- `act_invoke` — 必填 `id`，可選 `args`、`preview`、`tainted`、`taintToken`；非唯讀動作仍須通過 `Allow` 校驗。

## 測試

```sh
cd packages/act
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
