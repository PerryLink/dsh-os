# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可撤銷能力授權（Grant）與可稽核權限中心（倉庫目前版本：`0.4.2`，npm 已登記版本：`0.4.1`；未發布版本不代表 npm 最新版）。

`dsh-allow` 提供宿主介面 `ctx.allow` 以及面向模型的 `request`/`wait`/`list`/`check` 工具；預設記憶體儲存，支援可選的原子 JSON 檔案持久化（含 `fsync`）。審批採用兩步協定：模型只能發起待審批的 `Request`，只有人類可呼叫 `approve`/`deny` 做出決定，且核准會在同一次原子寫入中產生帶次數預算（預設 1 次，執行前原子扣減）的 `Grant`。

> **控制面不是沙箱；回合外（out-of-turn）授權由 Grant 承擔。** 它記錄並回答「誰在什麼範圍內核准了什麼、有效期多久」，無法阻止同行程程式碼繞過校驗，也不取代 DSH 的審批彈窗或 OS 沙箱。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-allow
```

零第三方執行期相依，無須建置步驟，支援 Node.js 22+。

## 宿主接入與服務 API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| 方法 | 回傳值 |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | 待審批 `Request`（`maxUses` 為 `1..100`；傳入特權欄位報 `E_PRIVILEGED`） |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }`，綁定 `requestHash` 並單次落盤；僅允許收窄 scope 與預算 |
| `deny({ id, by, reason })` | `{ request }`；終態且冪等 |
| `requests({ status?, subject? })` | 按精確 `status`/`subject` 篩選的 `Request[]` |
| `wait(id, { timeoutMs?, subject? })` | 輪詢目前 `Request`（預設 5s，上限 25s） |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | 相容管理路徑直接簽發 `Grant` |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`；允許時原子消耗 1 次 |
| `revoke(id, { subject }?)` | 撤銷 `Grant`（冪等） |
| `list(filter?)` | 篩選查詢 `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | 稽核事件（預設保留最多 200 筆 check 事件、總計 2000 筆）與累計統計 |

作用域支援 `*`、前綴萬用字元（`repo:*`）、精確比對（`repo:src`）及陣列覆蓋。Grant 預設 TTL 為 24 小時（上限 30 天），Request 預設 TTL 為 10 分鐘（上限 30 分鐘）。

## Agent 工具

預設暴露工具：`allow_check`、`allow_request`、`allow_wait`、`allow_requests`（模型無法自行簽發或核准 Grant）。僅當面向人類的用戶端顯式設定 `exposeAdminTools: true` 時，才額外註冊 `allow_issue`、`allow_approve`、`allow_deny`、`allow_revoke`、`allow_list`。

- `allow_check` — 校驗具體 `subject`/`capability`/`scope` 並扣減 1 次預算，回傳 `remainingUses`。
- `allow_request` — 建立待審批 `Request`（`maxUses` 預設 1，上限 100）。
- `allow_wait` — 輪詢單一請求狀態（預設 5s，上限 25s）。
- `allow_requests` — 僅列出指定 `subject` 的待審批請求。

## 持久化

預設純記憶體；設定 `config.stateFile` 後，透過同目錄 `0600` 暫存檔 + `fsync` + 原子 `rename` 持久化 Grants、Requests、計數器與稽核日誌（格式版本 `2`，相容 `dsh-os approvals` CLI）。檔案損毀或不可讀時失敗關閉並拋出 `E_STATE`。

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## 安全模型

- **失敗關閉（Fail closed）**：未知、越界、過期、已撤銷、耗盡或狀態異常永不放行；落盤失敗自動回滾記憶體計數。
- **禁止模型自批**：預設工具集無核准/簽發能力，`allow_request` 拒絕 `approver`/`by`/`id`/狀態/雜湊欄位。
- **綁定與原子消耗**：`approve` 先驗 `requestHash`，預設單次預算，防止同一次授權被重放。
- **拒絕優先與無憑證儲存**：不覆蓋 DSH 拒絕策略；請勿在 `evidence` 中存放金鑰原文。

## 測試

```sh
cd packages/allow
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
