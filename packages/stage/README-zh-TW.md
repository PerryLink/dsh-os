# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的顯示器、視窗與工作區拓撲協定，支援相對分區配置、可復原意圖記錄與可選實驗性原生介面卡（倉庫目前版本：`0.2.2`；npm 登記版本：`0.2.1`；未發佈的倉庫版本並非 npm 最新版）。

**Stage 透過 `ctx.stage` 與八個 `stage_*` 工具管理顯示器與視窗拓撲，使用相對 `workArea` 的 `0..1` 分區座標、附帶 `topologyHash` 驗證的可復原配置意圖，以及預設 `mock`、按需啟用的原生視窗介面卡。**

**與 DeepSeek 無關。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標，本套件為獨立社群外掛。

## 安裝

```sh
dsh plugin --profile web add dsh-stage
```

純 ESM，零執行期相依，需求 Node.js 22.19+（或 24.9+）。

## 宿主服務 `ctx.stage` 與分區配置

```js
apply(ctx, { adapter: 'mock' }) // 或 'macos' / 'windows'
const stage = ctx.get('stage')
```

- 依顯示器 `workArea` 的 `0..1` 相對座標定義分區配置，屏蔽解析度差異。
- 每次套用配置皆會記錄可復原意圖並驗證 `topologyHash`，拓撲變更時回傳 `stale_topology`。

## 可選實驗性原生介面卡

- **`mock`**（預設）：純記憶體確定性介面卡，適合規劃、測試與演練。
- **`macos`**：透過 JXA/AX 操作視窗，需授予輔助使用（Accessibility）與自動化（Automation）權限，不需螢幕錄製權限。
- **`windows`**：透過 PowerShell `Add-Type` P/Invoke 結合 PMv2 DPI 與 DWM 可見邊框計算座標。
- **Linux / Wayland**：暫不支援。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `stage_topology` | 讀取目前規劃態顯示器與視窗拓撲 |
| `stage_layout_set` | 定義或更新命名相對分區配置 |
| `stage_layout_apply` | 依 `topologyHash` 套用配置並記錄可復原意圖 |
| `stage_layout_list` | 列出已儲存的配置方案 |
| `stage_undo` | 復原最近一次配置變更 |
| `stage_live_topology` | 透過原生介面卡觀測即時視窗拓撲 |
| `stage_live_move` | 移動已觀測到的顯式視窗 ID |
| `stage_live_resize` | 調整已觀測到的顯式視窗 ID 尺寸 |

## 安全與邊界

- 僅允許操作已觀測到的顯式視窗 ID，拒絕 `all`、`*` 或未觀測 ID；絕不讀取視窗標題。
- 原生介面卡僅執行固定腳本（`shell: false`），寫前必讀驗證（`expect`），逾時上限為 macOS 5 秒、Windows 8 秒。

## 測試與授權

```sh
cd packages/stage
node --test
```

授權條款：MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
