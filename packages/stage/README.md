# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的显示器、窗口与工作区拓扑协议，支持相对分区布局、可撤销意图记录与可选实验性原生适配器（仓库当前版本：`0.2.1`；npm 登记版本：`0.2.0`；未发布的仓库版本并非 npm 最新版）。

**Stage 通过 `ctx.stage` 与八个 `stage_*` 工具管理显示器与窗口拓扑，使用相对 `workArea` 的 `0..1` 分区坐标、带 `topologyHash` 校验的可撤销布局意图，以及默认 `mock`、按需启用的原生窗口适配器。**

**与 DeepSeek 无关。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标，本包为独立社区插件。

## 安装

```sh
dsh plugin --profile web add dsh-stage
```

纯 ESM，零运行时依赖，要求 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.stage` 与分区布局

```js
apply(ctx, { adapter: 'mock' }) // 或 'macos' / 'windows'
const stage = ctx.get('stage')
```

- 按显示器 `workArea` 的 `0..1` 相对坐标定义分区布局，屏蔽分辨率差异。
- 每次应用布局都会记录可撤销意图并校验 `topologyHash`，拓扑发生变化时返回 `stale_topology`。

## 可选实验性原生适配器

- **`mock`**（默认）：纯内存确定性适配器，适合规划、测试与演练。
- **`macos`**：通过 JXA/AX 操作窗口，需授予辅助功能（Accessibility）与自动化（Automation）权限，不需要屏幕录制权限。
- **`windows`**：通过 PowerShell `Add-Type` P/Invoke 结合 PMv2 DPI 与 DWM 可见边框计算坐标。
- **Linux / Wayland**：暂不支持。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `stage_topology` | 读取当前规划态显示器与窗口拓扑 |
| `stage_layout_set` | 定义或更新命名相对分区布局 |
| `stage_layout_apply` | 按 `topologyHash` 应用布局并记录可撤销意图 |
| `stage_layout_list` | 列出已保存的布局方案 |
| `stage_undo` | 撤销最近一次布局变更 |
| `stage_live_topology` | 通过原生适配器观测实时窗口拓扑 |
| `stage_live_move` | 移动已观测到的显式窗口 ID |
| `stage_live_resize` | 调整已观测到的显式窗口 ID 尺寸 |

## 安全与边界

- 仅允许操作已观测到的显式窗口 ID，拒绝 `all`、`*` 或未观测 ID；绝不读取窗口标题。
- 原生适配器仅执行固定脚本（`shell: false`），写前必读校验（`expect`），超时上限为 macOS 5 秒、Windows 8 秒。

## 测试与许可

```sh
cd packages/stage
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
