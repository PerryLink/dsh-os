# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的記憶體事件觸發織網，支援去重、條件 DSL、冷卻時間與 `agent` / `fs` / `webhook` 三類真實事件來源（倉庫目前版本：`0.4.1`；npm 登記版本：`0.4.0`；未發佈的倉庫版本並非 npm 最新版）。

**Trigger 透過 `ctx.triggers` 與七個 `trigger_*` 工具將事件路由至動作：提供帶去重的至少一次語意、單觸發器 `cooldownMs` 冷卻、2 KiB 上限遮罩載荷投影與事件來源污染標記傳播。**

**與 DeepSeek 無關。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標，本套件為獨立社群外掛。

## 安裝

```sh
dsh plugin --profile web add dsh-trigger
```

純 ESM，零執行期相依，需求 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.triggers` 與執行語意

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- 純記憶體運作，支援去重（at-least-once with dedupe）、條件 DSL 與單觸發器 `cooldownMs`。
- `runs()` 僅保存 2 KiB 上限的遮罩 `payload` 投影與展示用 `path`，避免大載荷撐爆稽核記錄。

## 內建真實事件來源

- **`agent`**：監聽 `session/event`、`agent/error` 與 `agent/status`。
- **`fs`**：基於 `ctx.fs.watch` 的非遞迴快照差分，預設防抖 `debounceMs: 300`。
- **`webhook`**：掛載 `POST /os-trigger/<token>` 於 `ctx.webServer`，預設僅限迴環存取（除非設定 `allowNonLoopback: true`），限制 `maxBodyBytes: 262144` 與防重放視窗 `replayWindowMs: 300000`，支援透過 `secretEnv` 驗證 HMAC 標頭 `x-dsh-trigger-signature-256`。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `trigger_register` | 註冊具事件比對、條件 DSL 與 `cooldownMs` 的觸發器 |
| `trigger_list` | 列出已註冊觸發器 |
| `trigger_fire` | 手動觸發一次事件（無污染標記） |
| `trigger_runs` | 檢視近期觸發執行記錄與 2 KiB 遮罩載荷投影 |
| `trigger_sources` | 列出 `agent` / `fs` / `webhook` 事件來源狀態 |
| `trigger_source_start` | 啟動指定事件來源 |
| `trigger_source_stop` | 停止指定事件來源 |

## 安全與污染傳播

- 所有由事件來源驅動的執行記錄及其儲存載荷投影皆附帶 `tainted: true` 與 `taintSource`；僅手動呼叫 `trigger_fire` 維持非污染狀態。
- `webhook` 預設僅接受本機迴環請求，並透過 HMAC 簽章與 `replayWindowMs` 防重放保護入口。

## 測試與授權

```sh
cd packages/trigger
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
