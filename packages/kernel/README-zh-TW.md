# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 `dsh-os` 的薄能力核心：描述符協定、註冊表、舊工具橋、六個 `os_*` 動詞、Allow 授權橋、內容雜湊汙點門與可選冪等日誌（倉庫目前版本：`0.6.1`，npm 已登記版本：`0.6.0`；未發布版本不代表 npm 最新版）。

`dsh-os-kernel` 是路由與協定層，而非作業系統實作：它不保存剪貼簿、不開啟視窗、不執行檢查、不寫業務檔案。各模組維持獨立服務、儲存與測試，可單獨安裝與解除安裝。

**與 DeepSeek 無隸屬關係。** DeepSeek 與 DeepSeek Harness 為其各自所有者的商標。本套件為獨立社群開源專案。

## 安裝

```sh
dsh plugin --profile web add dsh-os-kernel
```

零第三方執行期相依，純 ESM，支援 Node.js 22.19+（或 24.9+）。

## 核心能力

1. **描述符協定**：`validateDescriptor()` / `normalizeDescriptor()` 驗證並規範化能力描述符（`id`、`title`、`summary`、`whenToUse`、`whenNotToUse`、`inputSchema`、`risk`、`permissions`、`handler` 等）。
2. **註冊表與 `KernelService`**：支援 `register`、`list`、`search`、`resolve`、`invoke`、延遲載入條目、衝突報錯 `E_CONFLICT`、9 類標準化錯誤 `E_*`，以及 `refreshLegacy({ scope })` 與 `stats()`。
3. **六個閘道動詞**：`os_find`（檢索能力卡片）、`os_do`（執行並回傳 `os.result/v1`）、`os_request`（向 `ctx.allow` 申請 `cap:<id>` 或 `cap:<id>:tainted`）、`os_observe`（重新整理並單次消費快取授權）、`os_help`（規劃步驟與風險）、`os_status`（輸出模組、`legacy` / `capabilities` 計數與健康狀態）。

## 權限橋與內容雜湊汙點門

- **Allow 權限橋**：統一使用 `cap:<descriptor.id>`（如 `cap:act.fs.write`）貫通 `os_request` → `os_observe`（單次消費並依 `subject + id + args 指紋` 快取）→ `os_do`，不儲存明文參數。
- **內容雜湊汙點門**：對 `snip_get`、`seek_resolve`、`trigger_runs` 及攜帶 `taintToken` 的回傳文字計算 SHA-256 摘要（記憶體中最多保留 256 條摘要，不記錄明文）。當 `act.fs.write` 寫入已登記摘要時，除基礎授權外還須具備 `cap:act.fs.write:tainted` 授權或有效期內（5 分鐘、單次使用）的 `taintToken`，否則回傳 `E_DENIED`（`subcode: "grant_required"`）。此門禁僅針對精確文字重用，不取代宿主級來源追蹤或沙箱。

## 冪等日誌與僅閘道掛載

- **冪等日誌**：`os_do` 記憶體重用 `idempotencyKey`；設定 `stateFile` 後以 `0600` 權限原子寫入最多 500 條 `{ argsHash, result }`（不落盤原始參數），同鍵異參回傳 `E_CONFLICT`。
- **僅閘道掛載**：在作用域掛載（agent preset 或 `agent.ctx`）中啟用 `gatewayOnly: true` 可透過 `ctx.tools.restrict` 隱藏非 `os_*` 工具，同時舊工具橋仍從全域視圖列舉 `legacy.<tool>` 供 `os_find`/`os_do` 呼叫；全域掛載會失敗關閉。舊宿主不支援 `schemas`/`get` 時可用 `legacyTools` 顯式傳入。

## 掛載與舊工具橋

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // 可選：首次 os_find / os_status 會延遲觸發
```

`refreshLegacy({ scope })` 自動跳過 `os_*`，將其他工具以 `fromTool()` 適配為 `legacy.<tool>`（描述符始終優先於舊工具，不搶占既有別名），並統一封裝為 `os.result/v1` 信封。

## 職責邊界

- **薄核心**：無業務模組、無網路存取；唯一可選持久化為 `stateFile` 冪等日誌。
- **模組解耦**：核心不匯入任何業務模組；各模組可在無核心時獨立執行。
- **獨立封裝**：零執行期相依，內建 `lib/envelope.js` 鏡像 `os.result/v1`。

## 測試

```sh
cd packages/kernel
node --test
```

## 授權條款

MIT。

## DSH 相容性

- 已適配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命週期與外掛契約，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
