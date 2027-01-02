# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的本地優先可檢索剪貼簿帳本，支援 `clipboard://<id>` 句柄、憑證遮罩與可選系統剪貼簿擷取（倉庫目前版本：`0.4.1`；npm 登記版本：`0.4.0`；未發佈的倉庫版本並非 npm 最新版）。

**Snip 透過 `ctx.snip` 與九個 `snip_*` 工具維護可檢索的本地剪貼簿歷史，預設關閉系統擷取並啟用金鑰遮罩（`[redacted:<reason>]`），所有項目強制標記 `tainted: true` 與 `taintSource: "clipboard"`。**

**與 DeepSeek 無關。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標，本套件為獨立社群外掛。

## 安裝

```sh
dsh plugin --profile web add dsh-snip
```

純 ESM，零執行期相依，需求 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.snip` 與設定

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- 檢索回傳標準 `os.result/v1` 信封，句柄格式為 `clipboard://<id>`。
- 預設保留 `ttlMs`（24 小時）、上限 `maxEntries`（200 筆）與單筆 `maxBytes`（64 KiB）；`stateFile` 採用 `0600` 權限原子寫入明文 JSON。

## 可選系統擷取與污染權杖

- **系統剪貼簿擷取**：預設 `capture.enabled: false`，顯式開啟後依平台呼叫 Windows WinRT/`Get-Clipboard`、macOS `pbpaste` 或 Linux `wl-paste`/`xclip`。
- **污染隔離**：每筆記錄皆帶 `tainted: true` 與 `taintSource: "clipboard"`。呼叫 `snip_get` 會簽發行程內 256 位元 `taintToken`（有效期限 `taintTtlMs` 預設 15 分鐘，最多 `taintMaxTokens` 個，絕不寫入 `stateFile`），供下游透過 `verifyTaintToken` 驗證。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `snip_add` | 手動寫入一筆剪貼簿項目 |
| `snip_capture` | 主動擷取一次系統剪貼簿（需開啟擷取） |
| `snip_watch_start` | 啟動輪詢監聽系統剪貼簿 |
| `snip_watch_stop` | 停止輪詢監聽 |
| `snip_search` | 以 `os.result/v1` 信封檢索剪貼簿歷史 |
| `snip_get` | 依句柄讀取完整內容並簽發行程內 `taintToken` |
| `snip_list` | 列出近期剪貼簿項目摘要 |
| `snip_forget` | 刪除指定項目 |
| `snip_clear` | 清空目前剪貼簿帳本 |

## 安全與邊界

- `excludeSecrets: true` 預設攔截疑似金鑰並替換為 `[redacted:<reason>]`，但仍屬盡力偵測，不可取代憑證庫。
- `taintToken` 僅存於記憶體中且受 `taintTtlMs` 限制，重啟即失效；若啟用 `stateFile`，檔案為 `0600` 明文 JSON。

## 測試與授權

```sh
cd packages/snip
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
