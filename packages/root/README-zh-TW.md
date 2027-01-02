# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的命名、可解釋環境設定檔帳本（倉庫目前版本：`0.1.4`，npm 已登記版本：`0.1.3`；未發布版本不代表 npm 最新版）。

**Root 僅作為環境設定帳本與解譯器，絕不讀寫 `process.env`。** `ctx.env` 與五個 `root_*` 工具負責記錄命名環境設定檔（含繼承、拒絕規則與逐鍵來源），並解析出單一有效檢視；它不修改目前行程、Shell、子行程、代理或 `.env` 檔案。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-runtime-env
```

純 ESM，零第三方執行期相依，支援 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

提供 `set`、`get`、`list`、`remove`、`resolve(name, { layer }?)` 與 `explain(name, key)`，均回傳深拷貝或結構化來源說明。

## 設定檔模式與解析

- **欄位驗證**：變數名須符合 `^[A-Z_][A-Z0-9_]*$`；`vars` 會篩查疑似金鑰（命中拋出 `secret_in_vars`，應改用 `secretRefs` 參照名）；`proxy` 禁止嵌入使用者名/密碼；`deny` 支援不分大小寫萬用字元（`A-Z a-z 0-9 _ . * -`，最長 128 字元）；未知欄位直接拒絕。
- **繼承與可見性上限**：`resolve()` 依根祖先至目標順序合併 `vars`/`secretRefs`、`proxy`（逐欄位）、`pathPrepend`（去重保序）與 `deny`（聯集剔除並記入 `denied`）。`{ layer }` 依 `user < workspace < agent` 限制可見性，越權拋出 `layer_forbidden`；`explain()` 對被拒絕鍵絕不暴露其值。

## 持久化

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

設定 `stateFile` 後每次 `set`/`remove` 以 `0600` 權限原子落盤（寫入失敗自動回復記憶體變更）；格式為 `{ "version": 1, "profiles": [...] }`，損壞狀態拋出 `state_invalid`。

## Agent 工具

| 工具 | 說明 |
| --- | --- |
| `root_set` | 建立或取代設定檔（固定存為 `trust: agent`、`scope: agent`） |
| `root_get` | 讀取單一設定檔（不存在拋出 `profile_not_found`） |
| `root_list` | 列出所有設定檔 |
| `root_resolve` | 在 `agent` 可見性上限下解析設定檔（不接受 `layer` 參數） |
| `root_explain` | 在 `agent` 上限下解釋單鍵來源、覆寫鏈或拒絕原因 |

## 職責與安全邊界

- 不注入環境變數、不安裝代理、不解析真實憑證；`root_set` 無法建立高於 `agent` 信任級的設定檔；`vars` 金鑰篩查為盡力防禦，不能取代專用憑證庫。

## 測試與授權條款

```sh
cd packages/root
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
