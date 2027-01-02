# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 一條指令安裝並掛載六個核心 `dsh-os` 模組：Act、Allow、Snip、Check、Kernel 與 Shell（倉庫目前版本：`0.10.1`，npm 已登記版本：`0.10.0`；未發布版本不代表 npm 最新版）。

`dsh-os-kit` 是純相依型 Cordis 元套件（meta bundle），不包含任何業務程式碼、服務或 Agent 工具；其 `index.js` 僅保留空入口以符合套件規範，所有能力均由以下六個獨立版本化模組提供：

| 模組 | npm 套件名 | 宿主服務 |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 一次安裝全部六個模組

```sh
dsh plugin --profile web add dsh-os-kit
```

套件相依會拉取全部六個模組，並透過 `cordis.patch.yml` 的單次 `insert` 掛載；套件本身不攜帶 `config`，各模組保留預設值並可依 id 在設定檔中覆寫。

## 依需求單獨安裝

每個模組均獨立發布，也可僅安裝所需子集：

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## 移除套件

```sh
dsh plugin --profile web remove dsh-os-kit
```

移除套件不會影響你單獨安裝的直接相依模組；僅作為套件間接相依引入的模組可隨套件一併清理。

## 相依例外說明

`dsh-os` 模組契約禁止普通模組宣告執行期相依；**Kit 是顯式宣告的例外**（清單含 `"kit": true`），不含執行期邏輯，其六項 `dependencies` 對應上述六個模組並採用相容語意化範圍：`dsh-act ^0.7.0`、`dsh-allow ^0.4.0`、`dsh-snip ^0.4.0`、`dsh-canary ^0.4.0`、`dsh-os-kernel ^0.6.0`、`dsh-os-shell ^0.4.0`。

## 執行需求

Node.js 22.19+（或 24.9+）及 DSH `>=0.2.1-rc.2 <0.5.0-0`。

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
