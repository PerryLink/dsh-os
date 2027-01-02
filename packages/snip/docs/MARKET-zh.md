# Snip (`dsh-snip`) — 市场展示文案

## 一句话卖点
面向 DeepSeek Harness 的本地优先可检索剪贴板账本，内置密钥脱敏、可选系统采集与进程内污染令牌校验。

## 核心能力
- **可检索本地账本**：通过 `ctx.snip` 与 9 个 `snip_*` 工具管理剪贴板历史，分配 `clipboard://<id>` 句柄并以 `os.result/v1` 返回搜索结果。
- **密钥脱敏与污染令牌**：默认 `excludeSecrets: true` 自动替换为 `[redacted:<reason>]`，全部条目强制标记 `tainted: true`，`snip_get` 签发不落盘的 256 位 `taintToken`。
- **可选跨平台采集**：默认关闭系统采集，按需开启后支持 Windows WinRT/`Get-Clipboard`、macOS `pbpaste` 与 Linux `wl-paste`/`xclip`。

## 适用场景
- Agent 回溯近期复制的代码片段、日志或参考文本
- 在防止剪贴板敏感凭据外泄的同时，用 `verifyTaintToken` 对下游动作施加污染门禁

## 版本与兼容性
- 仓库当前版本：`0.4.1`（npm 登记版本：`0.4.0`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
