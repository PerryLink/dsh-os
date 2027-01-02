# Stage (`dsh-stage`) — 市场展示文案

## 一句话卖点
面向 DeepSeek Harness 的显示器与窗口拓扑协议，用相对 `workArea` 的分区坐标、可撤销意图与最小权限原生适配器安全编排桌面布局。

## 核心能力
- **分辨率无关的相对分区**：基于 `0..1` 相对 `workArea` 坐标定义命名布局，`stage_layout_apply` 通过 `topologyHash` 校验防误操，并支持 `stage_undo` 一键回滚。
- **可选实验性原生适配器**：默认 `mock` 零副作用；按需切换 `macos`（JXA/AX，无需屏幕录制权限）或 `windows`（PowerShell P/Invoke PMv2 DPI + DWM 可见边框）。
- **严格窗口安全边界**：只接受已观测到的显式窗口 ID，禁止 `all`/`*`，绝不读取窗口标题，固定脚本 `shell: false` 并强制写前校验 `expect`。

## 适用场景
- 多屏开发、演示或审阅场景下的标准化窗口布局切换与撤销
- 在不暴露窗口标题隐私的前提下为 Agent 提供可控的桌面编排能力

## 版本与兼容性
- 仓库当前版本：`0.2.2`（npm 登记版本：`0.2.1`）
- 适配 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`），零运行时依赖，MIT 协议。
