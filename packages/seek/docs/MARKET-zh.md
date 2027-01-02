# Seek (`dsh-seek`) — 市场展示文案

## 一句话卖点
DeepSeek Harness 的跨源证据检索协议，把本地定位、用户记忆与审计账本统一成可验证的 `dsh://<source>/<id>` 引用。

## 核心能力
- **统一跨源检索与解析**：`ctx.evidence` 与 `seek_search` / `seek_resolve` 以 `os.result/v1` 分页信封返回结构化证据与原文解析。
- **局部容错与污染标记**：通过 `Promise.allSettled` 隔离单源故障与超时（默认 `timeoutMs: 10000`），所有归并结果均附带 `tainted: true` 与 `taintSource`。
- **第一方提供方开箱即用**：自动探测 `locator`（fail-closed `pathPrefix=<cwd>`）、`memento`（仅限 `user-global`）与 `trace`（仅限活跃账本）。

## 适用场景
- Agent 跨多来源查证并保留可回溯的 `dsh://` 证据链接
- 在隔离不可信内容的同时合并文件、记忆与审计记录

## 版本与兼容性
- 仓库当前版本：`0.5.2`（npm 登记版本：`0.5.1`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
