# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的跨來源證據檢索與可驗證 `dsh://` 引用解析協定（倉庫目前版本：`0.5.1`；npm 登記版本：`0.5.0`；未發佈的倉庫版本並非 npm 最新版）。

**Seek 透過 `ctx.evidence` 與四個 `seek_*` 工具彙整多來源證據，為每筆命中產生可驗證的 `dsh://<source>/<id>` 引用，並以 `os.result/v1` 信封回傳。** 所有合併命中皆帶有 `tainted: true` 與 `taintSource` 標記，支援 `Promise.allSettled` 局部容錯與可選的第一方提供者自動偵測。

**與 DeepSeek 無關。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標，本套件為獨立社群外掛。

## 安裝

```sh
dsh plugin --profile web add dsh-seek
```

純 ESM，零執行期相依，需求 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- 回傳標準 `os.result/v1` 信封（`limit` 預設 `10`、上限 `50`，支援 `offset` 與 `timeoutMs` 預設 `10000`）。
- 跨提供者並行查詢採用 `Promise.allSettled`，單一提供者失敗或逾時不會阻斷其餘結果，錯誤記錄於 `errors`。
- 每筆合併命中強制標記 `tainted: true` 與 `taintSource`，引用遵循 `dsh://<source>/<id>`（最長 512 字元）。

## 內建第一方提供者

呼叫 `seek_register_defaults` 或由宿主自動偵測時，可按需接入三個第一方提供者：

- **`locator`**：基於 `locator_find`（內容模式）與 `locator_resolve`（中繼資料模式）；強制 fail-closed `pathPrefix=<cwd>`，缺少 `cwd` 時回傳 `E_UNAUTHORIZED`。
- **`memento`**：僅查詢 `ctx.memory.query` 的 `scope: "user-global"` 與 `agentKey`，絕不跨查 workspace 作用域。
- **`trace`**：接入 `ctx.trace.search`/`list`，僅檢索活躍記憶帳本，回傳 `resolvable: true` 且 `tainted: true`。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `seek_search` | 跨已註冊提供者檢索證據並回傳 `os.result/v1` 分頁結果 |
| `seek_resolve` | 依 `dsh://<source>/<id>` 解析單筆證據詳情 |
| `seek_providers` | 列出目前已註冊的提供者與其能力狀態 |
| `seek_register_defaults` | 自動偵測並註冊可用的第一方提供者（`locator` / `memento` / `trace`） |

## 安全與邊界

- 所有跨來源合併命中皆視為不可信資料（`tainted: true`、`taintSource`），供下游策略顯式隔離。
- `locator` 嚴格以目前工作目錄為前綴邊界（fail-closed）；`memento` 不越權讀取 workspace 記憶。
- `timeoutMs` 限制單次檢索與解析耗時，避免慢提供者拖垮呼叫鏈。

## 測試與授權

```sh
cd packages/seek
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
