# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可稽核記憶體長期記憶治理協定（`dsh-memory-protocol/v1`、`trace/1`），支援出處追蹤、信心度衝突保護、敏感遮罩與 `dsh://` 引用驗證（倉庫目前版本：`0.3.2`；npm 登記版本：`0.3.1`；未發佈的倉庫版本並非 npm 最新版）。

**Trace 透過 `ctx.trace` 與七個 `trace_*` 工具為長期記憶加上治理護欄：每筆記憶皆記錄來源出處與 `ttlMs` 過期時間，低信心度寫入觸發衝突保護，遺忘後僅保留無本文墓碑，並可與 `dsh-memento` 與 `dsh-seek` 協同運作。**

**與 DeepSeek 無關。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標，本套件為獨立社群外掛。

## 安裝

```sh
dsh plugin --profile web add dsh-record
```

純 ESM，零執行期相依，需求 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.trace` 與治理規則

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **出處與過期**：遵循 `dsh-memory-protocol/v1`（`trace/1`），記錄來源、時間戳記與 `ttlMs` 自動過期。
- **衝突保護與遮罩**：低信心度覆寫回傳 `trace_confidence_too_low`（顯式傳入 `force: true` 方可覆寫）；`sensitivity: 'secret'` 自動遮罩為 `[redacted]`；`forget` 僅保留不含原文的墓碑記錄；支援 `trace-export-v1` 匯出格式。

## Memento 橋接與 `dsh://` 引用驗證

- **`dsh-memento` 唯讀橋接**：提供 `importFromMemento`、`exportToMemento` 與按需呼叫的 `registerAdapter()`，便於在治理帳本與 Memento 間遷移。
- **證據引用驗證**：當宿主掛載 `dsh-seek` 時，可透過 `ctx.evidence.resolve` 驗證記憶附帶的 `dsh://` 引用，受 `verifyRefs`、`refVerifyMode` 與 `verifyTimeoutMs`（預設 `10000`）控制。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `trace_remember` | 寫入或更新含出處、信心度與敏感度標記的記憶 |
| `trace_search` | 檢索活躍記憶帳本 |
| `trace_forget` | 遺忘指定記憶並留下無本文墓碑 |
| `trace_list` | 列出目前記憶項目與治理狀態 |
| `trace_import_memento` | 從 `dsh-memento` 匯入記憶記錄 |
| `trace_export_memento` | 將治理記憶匯出為 `trace-export-v1` / Memento 格式 |
| `trace_adapter_status` | 檢視 Memento 介面卡與引用驗證狀態 |

## 安全與邊界

- 純記憶體帳本，行程結束後不自動落盤；敏感項目（`sensitivity: 'secret'`）在檢視與匯出路徑中被遮罩為 `[redacted]`。
- 遺忘操作清除本文並保留不可逆墓碑，避免已遺忘內容重新浮現。

## 測試與授權

```sh
cd packages/trace
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
