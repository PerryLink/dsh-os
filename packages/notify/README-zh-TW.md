# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的通知管道註冊表與本地投遞台帳（倉庫目前版本：`0.1.2`，npm 已登記版本：`0.1.1`；未發布版本不代表 npm 最新版）。

**目前僅提供路由與投遞台帳，不含真實外發管道，資料不出行程。** `ctx.notify` 維護已註冊管道、依規則路由 `send()` 並記錄每次嘗試（可供 Ring 等模組接入升級通知）。npm 上的 `dsh-notify` 已被其他專案佔用，因此本模組以 `dsh-buzz` 發布，產品名為 **Notify**。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-buzz
```

零第三方執行期相依，純 ESM，支援 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // 傳輸由外部適配器自行實作；本套件不內建真實管道
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // 最新在前
ctx.notify.clear()
```

| 方法 | 說明 |
| --- | --- |
| `registerChannel({ name, send })` | 註冊適配器並回傳 `{ name }`；重名拋出 `E_CONFLICT`。 |
| `channels()` | 依註冊順序回傳已註冊管道名稱。 |
| `send({ channel, title, body?, priority?, dedupeKey? })` | 路由通知並回傳 `{ delivery, deduped }`；`priority` 支援 `low`/`normal`/`high`/`urgent`（預設 `normal`）；未知管道拋出 `E_UNAVAILABLE` 且不寫入台帳。 |
| `history(limit = 50)` | 回傳最新在前的投遞記錄（上限 1–1000）。 |
| `clear()` | 清空台帳與去重記憶並回傳 `{ cleared }`，已註冊管道維持掛載。 |

每條投遞記錄格式為 `{ id, channel, ok, error, at }`，凍結儲存且讀取回傳副本；**適配器拋出例外時記錄至台帳而不向外拋出**，僅路由或參數錯誤會 reject。

## 去重與外掛設定

- **`dedupeKey` 全域冪等**：預設 5 分鐘去重視窗內跨管道僅投遞一次，重複呼叫回傳原 `delivery` 與 `deduped: true` 且不再次呼叫適配器；失敗嘗試同樣佔位；`clear()` 清空去重狀態（僅行程內，不持久化）。
- **外掛設定**：支援 `dedupeWindowMs`（正數毫秒）與 `now`（測試用時鐘函式）。

## Agent 工具

| 工具 | 參數 | 回傳 |
| --- | --- | --- |
| `notify_send` | `channel`、`title`，可選 `body`、`priority`、`dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | 無 | `{ channels }` |
| `notify_history` | 可選 `limit` | `{ history }` |

## 錯誤碼

| 錯誤碼 | 含義 |
| --- | --- |
| `E_UNAVAILABLE` | 請求的管道尚未註冊 |
| `E_CONFLICT` | 管道名稱已存在 |
| `E_INVALID_ARGUMENT` | 設定、管道、標題、內文、優先級、去重鍵或數量上限非法 |

## 職責邊界

- 純路由器與本地台帳：無網路存取、無持久化、無遙測、無內建真實管道適配器；台帳僅證明本地已嘗試投遞，不代表遠端已送達。

## 測試與授權條款

```sh
cd packages/notify
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
