# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的唯讀上下文提供者協定（倉庫目前版本：`0.1.2`，npm 已登記版本：`0.1.1`；未發布版本不代表 npm 最新版）。

`dsh-scene`（產品名 **Context**）提供 `ctx.context` 提供者註冊表與並行快照契約：每個提供者可回傳 `app`、`window`、`selection`、`clipboard`、`files` 的任意子集，`snapshot()` 按提供者名稱合併並隔離單點失敗。本版本僅包含提供者協定與顯式標記的合成演示提供者，**不讀取作業系統剪貼簿**（剪貼簿歷史由 `dsh-snip` 負責），也不執行真實視窗/選區抓取。

> npm 上的 `dsh-context` 屬於其他作者專案，因此本模組以 `dsh-scene` 發布。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-scene
```

透過 `cordis.patch.yml` 掛載並提供 `ctx.context`。支援 Node.js 22.19+（或 24.9+），零第三方執行期相依，無須建置步驟。

## 服務與快照

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- 並行呼叫所有選定提供者的 `get()`，依提供者名稱歸併結果並深拷貝載荷。
- 單一提供者失敗不會導致整體快照失敗，錯誤以 `{ provider, code, message }` 記錄於 `errors` 中（未知錯誤對應 `E_UNAVAILABLE`，非物件回傳對應 `E_STATE`，未知欄位對應 `E_INVALID_ARGUMENT`）。
- 重複註冊同名提供者拋出 `E_CONFLICT`，查詢未註冊名稱拋出 `E_NOT_FOUND`。

## 提供者協定（Provider protocol）

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` 與 `get` 函式必填；`get()` 不接收參數並回傳上述 5 個欄位的任意子集，`undefined` 欄位自動捨棄。本模組不宣告 OS 能力、不直接存取作業系統。

## Agent 工具

| 工具 | 參數 | 回傳值 |
| --- | --- | --- |
| `context_snapshot` | `providers`（可選陣列） | `dsh.context.snapshot/v1` 快照物件 |
| `context_providers` | 無 | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | 無 | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` 註冊合成 `demo` 提供者（無 OS 存取，不提供剪貼簿資料），重複呼叫保持冪等。

## 邊界與範圍

- **已包含**：提供者註冊/註銷、並行快照、單點故障隔離、欄位校驗與三個 Agent 工具。
- **未包含**：真實作用中應用程式偵測、視窗列舉、文字選區讀取、OS 剪貼簿存取、背景監聽器與網路 I/O。

## 測試

```sh
cd packages/context
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
