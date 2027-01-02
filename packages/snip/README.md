# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的本地优先可检索剪贴板账本，支持 `clipboard://<id>` 句柄、凭据脱敏与可选系统剪贴板采集（仓库当前版本：`0.4.1`；npm 登记版本：`0.4.0`；未发布的仓库版本并非 npm 最新版）。

**Snip 通过 `ctx.snip` 与九个 `snip_*` 工具维护可检索的本地剪贴板历史，默认关闭系统采集并启用密钥脱敏（`[redacted:<reason>]`），所有条目强制标记 `tainted: true` 与 `taintSource: "clipboard"`。**

**与 DeepSeek 无关。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标，本包为独立社区插件。

## 安装

```sh
dsh plugin --profile web add dsh-snip
```

纯 ESM，零运行时依赖，要求 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.snip` 与配置

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- 检索返回标准 `os.result/v1` 信封，句柄格式为 `clipboard://<id>`。
- 默认保留 `ttlMs`（24 小时）、上限 `maxEntries`（200 条）与单条 `maxBytes`（64 KiB）；`stateFile` 采用 `0600` 权限原子写入明文 JSON。

## 可选系统采集与污染令牌

- **系统剪贴板采集**：默认 `capture.enabled: false`，显式开启后按平台调用 Windows WinRT/`Get-Clipboard`、macOS `pbpaste` 或 Linux `wl-paste`/`xclip`。
- **污染隔离**：每条记录均带 `tainted: true` 与 `taintSource: "clipboard"`。调用 `snip_get` 会签发进程内 256 位 `taintToken`（有效期 `taintTtlMs` 默认 15 分钟，最多 `taintMaxTokens` 个，绝不落盘到 `stateFile`），供下游通过 `verifyTaintToken` 校验。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `snip_add` | 手动写入一条剪贴板条目 |
| `snip_capture` | 主动采集一次系统剪贴板（需开启采集） |
| `snip_watch_start` | 启动轮询监听系统剪贴板 |
| `snip_watch_stop` | 停止轮询监听 |
| `snip_search` | 以 `os.result/v1` 信封检索剪贴板历史 |
| `snip_get` | 按句柄读取完整内容并签发进程内 `taintToken` |
| `snip_list` | 列出近期剪贴板条目摘要 |
| `snip_forget` | 删除指定条目 |
| `snip_clear` | 清空当前剪贴板账本 |

## 安全与边界

- `excludeSecrets: true` 默认拦截疑似密钥并替换为 `[redacted:<reason>]`，但仍属尽力检测，不可替代凭据库。
- `taintToken` 仅存在内存中且受 `taintTtlMs` 限制，重启即失效；若启用 `stateFile`，文件为 `0600` 明文 JSON。

## 测试与许可

```sh
cd packages/snip
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
