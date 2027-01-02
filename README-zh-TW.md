# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

一套面向 **DeepSeek Harness 的 OS 級原語**：11 個核心模組（Act、Allow、Snip、Check、Nest、Trigger、Seek、Trace、Stage、Ring、Root）、5 個可選模組（Help、Context、Cost、Backup、Notify），外加一層薄契約、一個可選 UI 外殼、一個目錄 CLI 與一個僅含依賴的 kit。

這些模組保持小而獨立：一個 Host 服務、≤6 個 agent 工具、零執行期依賴、獨立 semver、無跨模組匯入。契約（`dsh-os-contract`）與可選外殼是唯一的共享層；kit 不含業務程式碼。全部 23 個子套件已對齊 **DeepSeek Harness `0.4.1-alpha.1`**（支援預設 PTC `run_code` 模式下的唯讀 `isConcurrencySafe` 並行編排與嚴格 `output.schema`，同時相容 `0.4.0-rc.1`）。

<!-- automd:compat -->
> **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.1-alpha.1`）· Node.js `^24.22.3 || >=26.13.1` · 授權條款 `MIT` · 最近核驗 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

> **與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 是其各自所有者的商標。這些是獨立的社群套件，以 MIT 授權發佈。

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os 主圖" width="720">
</p>

![dsh-os 結構流程圖](docs/assets/dsh-os-flow-v5-light.svg)

![dsh-os 示範動畫](docs/assets/dsh-os-demo.gif)

[![終端機卡片：dsh-check 輸出 "Check REGRESSION" 並以 1 結束](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**10 分鐘可執行：** [`examples/os-kit`](examples/os-kit/README.md) 包含兩個零依賴示範——Allow + Act + Snip（拒絕 → 30 分鐘 Grant → 放行 → 撤銷 → 拒絕）以及 Check 回歸閘門。`node examples/os-kit/demo.mjs` 無需安裝或發佈任何套件（建議 Node `^24.22.3 || >=26.13.1`）。

**文件：** [快速開始](docs/quickstart.md) ·
[AI 手冊](docs/ai-handbook.md) ·
[真實模型評測](docs/eval-real.md)（10 場景，19/20） ·
[Web 審批橋接](docs/presets/web-approval.md) ·
[架構 0.3](docs/architecture-0.3.md) ·
[AI 能力卡片](docs/ai-capability-cards.md) ·
[驗證計畫](docs/validation/PLAN.md) ·
[驗證狀態](docs/validation/STATUS.md) ·
[本機冒煙（0.2.0）](docs/validation/SMOKE.md) ·
[實踐配方](docs/recipes/)（CI 閘門、agent 寫入、剪貼簿） ·
[故障排除](docs/troubleshooting.md)。

## 套件清單

| 產品 | 套件名 | 狀態 | 設計 / 說明 |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0（一次審批證明） | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0（一次性 Grant） | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0（擷取 + 汙點標記） | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0（執行器 + 信封） | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0（載荷 + 汙點標記） | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0（追蹤 + 汙點標記） | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0（memento + 引用校驗） | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0（macOS/Windows 轉接器） | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0（Grant 門控投遞） | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 可選 | 安裝診斷 / 首次執行 |
| **Context** | `dsh-scene` | 0.1.0 可選 | 上下文提供者協議 |
| **Cost** | `dsh-price` | 0.1.0 可選 | `dsh-cost-meter` 轉接器 |
| **Backup** | `dsh-timecapsule` | 0.2.0 可選 | 白名單快照 / 復原計畫 |
| **Notify** | `dsh-buzz` | 0.1.0 可選 | 管道註冊表 / 注意力路由器 |
| **Shell** | `dsh-os-shell` | 0.4.0 可選 | 防注入審批與活動面板 |
| **CLI** | `dsh-os-cli` | 0.2.0 工具 | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 函式庫 | result/error/handle 協議 |
| **Kit** | `dsh-os-kit` | 0.10.0 元聚合套件 | 安裝 6 個最新模組 |
| **Kernel** | `dsh-os-kernel` | 0.6.0 核心 | 簡潔的一次審批橋接 |
| **MCP** | `dsh-os-mcp` | 0.2.0 工具 | 預設唯讀 + 寫入審批路徑 |
| **A2A** | `dsh-os-a2a` | 0.1.0 工具 | agent card + 任務協議原型 |

**所有套件均為無作用域（unscoped）套件名。** 當精確裸名已被佔用或被 npm 名稱相似性規則攔截時，套件採用相近的裸名：**Check → `dsh-canary`**、**Root → `dsh-runtime-env`**、**Trace → `dsh-record`**、**Context → `dsh-scene`**、**Cost → `dsh-price`**、**Backup → `dsh-timecapsule`**、**Notify → `dsh-buzz`**。產品名仍維持 Check/Root/Trace/Context/Cost/Backup/Notify。

## 安裝

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## 儲存庫結構

```
packages/    每個原語一個 npm 套件
examples/    零依賴可執行示範
docs/        設計說明與實作契約
scripts/     鷹架、測試與發佈輔助腳本
```

## 目前狀態

23 個套件均提供 0.1.x–0.4.x MVP：服務、agent 工具、測試與套件清單（視適用情況為函式庫或 CLI）。0.2.0 加入了真實轉接器；0.3.0 加入了核心 + 權限請求流 + Act 檔案系統動作 + 人工監督：Check 無頭執行器、Snip 剪貼簿擷取、Trigger agent/fs/webhook 事件源、Seek locator/memento 提供者、Stage macOS/Windows 視窗、Trace memento 轉接器、Ring webhook/ntfy/console 管道以及 React 外殼。0.4.0 加入了按次/預算限次 Grant（Allow 0.4）、核心舊工具橋接、MCP 寫入審批、更安全的 Check 執行以及四模組 `dsh-os-kit` 0.4。`node scripts/test-all.mjs` 執行 21 個測試套件；`npm run verify` 執行完整的四門禁發佈檢查。可安裝項與已知限制詳見 [0.4 發佈說明](docs/community/release-notes-0.4.md)。

## 開發

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI 與發佈

CI（`.github/workflows/ci.yml`）在啟用了 npm 快取的 Node 24 / 26 基線上執行，並依序執行四道門禁：

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` 對每個 `packages/*` 執行 `npm pack --dry-run --json`，若壓縮檔缺少 `package.json`、`index.js`、`cordis.patch.yml`、`README.md` 或 `LICENSE` 則失敗。
- `check-versions` 會在 `version` 無效、`engines.dsh` 缺少上界、`publishConfig.registry` 不是 npmjs 或 `dependencies` 非空時失敗。

在本機執行 `npm run verify` 會執行包含套件測試在內的同一套檢查順序。

發佈**永不自動執行**。`.github/workflows/release.yml` 僅支援 `workflow_dispatch`：接收逗號分隔的 `package` 輸入（例如目錄名 `act,allow` 或 npm 套件名 `dsh-act`），在 Node 24 上執行同一套門禁，然後僅對所選套件執行 `npm pack` 並將壓縮檔上傳為建置產物。發佈是由維護者手動完成的步驟：需要儲存庫金鑰 `NPM_TOKEN`（僅允許發佈 `dsh-*` 的細粒度 npm token）、受審批保護的發佈環境，以及對已審閱壓縮檔顯式執行 `npm publish`。該工作流程從不執行 `npm publish`。

## 社群 / 驗證

- **提交材料包（已準備，未送出）：** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) —— 僅包含一個條目（`dsh-allow`）；[dsh-market 就緒檢查](docs/community/dsh-market.md) —— 等待 awesome 合併。[launch.md](docs/community/launch.md) 作為歷史紀錄保留。
- **0.4 發佈說明：** [中文 / English](docs/community/release-notes-0.4.md)。
- **驗證進度：** [STATUS](docs/validation/STATUS.md) —— 截至 2026-11-21 為 **0/10 設計夥伴訪談、0/3 外部活躍安裝、0/1 Check POC**；維護者冒煙測試單獨記錄於 [SMOKE.md](docs/validation/SMOKE.md)。無編造資料。
- **官方 Discussions 展示帖：** **未發佈** —— 屬於由使用者主動中止的操作。目前唯一活躍路徑為 awesome → dsh-market。
- **上游 RFC（建議，非強制要求）：** [`ctx.actions`](docs/rfcs/ctx-actions.md)、[`ctx.grant`](docs/rfcs/ctx-grant.md)、[`ctx.triggers`](docs/rfcs/ctx-triggers.md)。
- **遙測：** [docs/telemetry.md](docs/telemetry.md) —— 預設關閉；預設執行期不包含任何遙測或網路程式碼。
- **參與貢獻：** [CONTRIBUTING.md](CONTRIBUTING.md)、[issue 範本](.github/ISSUE_TEMPLATE/) 與 [pull request 範本](.github/PULL_REQUEST_TEMPLATE.md)。
- **與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 是其各自所有者的商標。

## 授權條款

MIT。
