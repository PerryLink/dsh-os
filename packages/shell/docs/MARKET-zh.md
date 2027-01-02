# OS Shell (`dsh-os-shell`) — 市场展示文案

## 一句话卖点
DeepSeek Harness 的零构建 Web 侧边栏 UI 壳层，把审批、活动审计、动作执行、剪贴板与自检收拢在一个所有者专用面板中。

## 核心能力
- **五合一 OS 侧边栏**：内置 Approvals、Activity、Act、Snip、Check 五个标签页，免前端构建直连宿主 React（`ui/client.js`）。
- **所有者专用 JSON HTTP 桥**：经 `ctx.webServer` 暴露 8 个只对所有者开放且强制 `cache-control: no-store` 的管理端点。
- **人工审批防绕过**：Approvals 拒绝非人工前缀与自我审批，UI 动作调用固定以 `ui:os-shell` 身份过审，绝不自动签发权限。

## 适用场景
- 在 Web 端集中处理 `allow.requests` 审批队列并实时追踪 Allow / Act 审计流
- 无需额外部署后台即可检索剪贴板记录与查看最近一次 Check 结果

## 版本与兼容性
- 仓库当前版本：`0.4.2`（npm 登记版本：`0.4.1`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
