# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可選 Web 側邊欄 UI 殼層、檢視註冊表與擁有者專用 JSON HTTP 橋接（倉庫目前版本：`0.4.2`；npm 登記版本：`0.4.1`；未發佈的倉庫版本並非 npm 最新版）。

**OS Shell 在不引入前端建置步驟的前提下，為 DeepSeek Harness 提供 `ctx.osShell` 檢視註冊表、手寫 React 用戶端套件（`ui/client.js`，`dsh.client.platform: "web"`）以及僅限擁有者存取的 JSON HTTP 橋接。** 側邊欄 **OS** 面板集中顯示審批、活動稽核、動作呼叫、剪貼簿與自檢五個分頁。

**與 DeepSeek 無關。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標，本套件為獨立社群外掛。

## 安裝

```sh
dsh plugin --profile web add dsh-os-shell
```

純 ESM，零執行期相依，需求 Node.js 22.19+（或 24.9+）；用戶端 React 由宿主提供。

## 宿主服務 `ctx.osShell` 與側邊欄檢視

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

**OS** 側邊欄面板內建五個檢視分頁：

- **Approvals**：對接 `allow.requests`，集中批准或拒絕待決授權請求。
- **Activity**：彙整 `Allow` 與 `Act` 的稽核事件流。
- **Act**：以固定主體 `ui:os-shell` 發起受控動作呼叫。
- **Snip**：檢索剪貼簿帳本項目。
- **Check**：檢視最近一次診斷檢查結果。

## 擁有者專用 HTTP 橋接

透過 `ctx.webServer` 公開僅限擁有者存取的 JSON 路由，所有回應均附帶 `cache-control: no-store`：

- `GET /api/os-shell/snapshot`、`POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`、`GET /api/os-shell/check/last`
- `GET /api/os-approvals`、`POST /api/os-approvals/:id/approve`、`POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `os_shell_views` | 列出目前已註冊的 OS Shell 檢視 |
| `os_shell_open` | 請求開啟指定檢視 |
| `os_shell_close` | 請求關閉指定檢視 |

## 安全與邊界

- 僅存記憶體狀態，絕不自行簽發權限或自動核准請求。
- Approvals 強制要求真實人工 `by` 識別，拒絕 `agent:`、`session:`、`tool:`、`plugin:`、`ui:` 前綴及自我審批。
- UI 中的 Act 呼叫固定使用主體 `ui:os-shell`，仍須通過既有權限門禁驗證。

## 測試與授權

```sh
cd packages/shell
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
