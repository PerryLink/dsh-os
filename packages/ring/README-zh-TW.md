# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的審批 SLA、確認、升級與不可變稽核回執模組，支援按需啟用且受 Allow Grant 門控的 webhook/ntfy 外發（倉庫目前版本：`0.4.1`，npm 已登記版本：`0.4.0`；未發布版本不代表 npm 最新版）。

**Ring 是審批 SLA 帳本，而非通知應用，也不支援遠端審批。** 預設完全離線：不啟用任何管道、不設定 URL、不開啟網路通訊端，所有步驟均記錄為本地不可變回執。確認（`ack`）不等於核准，`ring_notify` 僅作提醒，最終放行仍由 Web/宿主審批入口完成。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-ring
```

零第三方執行期相依，純 ESM，支援 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. 宿主側簽發外發授權（Ring 自身永不簽發 Grant）
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. 顯式設定管道（設定本身不產生網路 I/O）
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

提供 `raise`、`configureChannels`、`channels`、`notify`、`tick`、`ack`、`escalate`、`resolve`、`list`、`get` 與 `receipts` 方法。

## 通知管道與 Grant 門控外發

- **預設離線**：管道註冊表初始為空；可透過外掛設定 `channels` 或 `configureChannels({ webhook?, ntfy?, console? })` 顯式開啟。`webhook` 支援 HMAC `X-Ring-Signature: sha256=<hex>` 與 5 秒逾時；`ntfy` 預設指向 `https://ntfy.sh`；`console` 僅輸出至本地標準輸出。負載不含理由、工具參數、路徑、金鑰或審批回呼。
- **Grant 門控**：每次外發前呼叫 `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })`。`requireGrant` 預設為 `true`（僅測試/遷移可設 `false`），自動 `tick()` 使用外掛設定的 `subject`，無授權時寫入 `blocked` 回執而非外發；`notify()` / `ring_notify` 缺少主體拋出 `E_INVALID_ARGUMENT`，缺少授權拋出 `E_DENIED`（`subcode: 'grant_required'`）且不寫回執。

## SLA 狀態機與不可變回執

- **預設階梯**：`t0 = 0 s (local)`、`t1 = 3 min (local)`、`t2 = 10 min (webhook)`、`t3 = 30 min (voice)`，60 分鐘過期（`expired`）。已 `ack` 事項停止自動升級；過期事項僅能經顯式 `escalate(id, { to })` 重新喚起並標為 `late`；每次 `tick` 最多補發一條最高到期層級升級。
- **不可變回執**：`kind` 含 `delivery`、`blocked`、`escalation`、`ack`、`decision`、`expiry`，附穩定 `dedupeKey`（`<caseId>:t<level>:<channel>`），凍結追加儲存並回傳防禦性副本。

## Agent 工具

| 工具 | 參數 |
| --- | --- |
| `ring_raise` | `source`，可選 `risk`、`ttlMs`、`escalationChain` |
| `ring_ack` | `id`、`by` |
| `ring_escalate` | `id`，可選 `to` |
| `ring_list` | 可選 `status` |
| `ring_receipts` | `id` |
| `ring_channels` | 無 |
| `ring_notify` | `id`，可選 `channel`（主體僅轉發 `exec.subject`） |
| `ring_tick` | 可選 `at`（毫秒時間戳記） |

刻意不提供面向模型的 `ring_resolve`，確保審批結論只能由人工/宿主入口記錄。

## 錯誤碼

| 錯誤碼 | 含義 |
| --- | --- |
| `E_STATE` | 非法狀態流轉（如對已關閉/過期事項直接 `ack` 或 `resolve`） |
| `E_NOT_FOUND` | 未知事項 `id` |
| `E_INPUT` | 參數、風險、狀態、時間戳記、升級目標或管道設定非法 |
| `E_INVALID_ARGUMENT` | `requireGrant` 開啟時呼叫 `notify()`/`ring_notify` 未提供 `subject` |
| `E_DENIED` | 缺少有效的 `ring:notify` Grant（含 `subcode: 'grant_required'`） |
| `E_TTL` / `E_CHAIN` | 非法 `ttlMs` 或非法/重複升級鏈 |
| `E_UNAVAILABLE` | 管道未設定、投遞失敗或逾時 |

## 職責邊界

- 無持久化、無遙測、無入站 Web 服務、無遠端審批、無自動聯網；外發逾時預設限制 5 秒且失敗永不轉化為審批結論。

## 測試與授權條款

```sh
cd packages/ring
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
