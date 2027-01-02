# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 `dsh-os` 模块家族的只读安装诊断与首次运行向导（仓库当前版本：`0.1.2`，npm 已登记版本：`0.1.1`；未发布版本不代表 npm 最新版）。

`dsh-help` 提供宿主服务 `ctx.help` 与三个只读 Agent 工具。它仅读取当前 Cordis 上下文并返回诊断结果与有序安装建议，**绝不执行安装、不启动子进程、不写文件、不访问网络**。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-help
```

零第三方运行时依赖，无需构建步骤，支持 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // 调用 ctx.provide('help', service)
// 或通过上下文获取：
const help = ctx.get('help')
```

`apply(ctx)` 返回服务实例，并在 `ctx.tools` 可用时注册三个工具；无工具注册表时服务仍可独立调用。

| 方法 | 返回结果 |
| --- | --- |
| `doctor()` | Node、DSH 版本（依次读取 `ctx.get('dshVersion')` 与 `process.env.DSH_VERSION`）、11 个 `dsh-os` 模块安装状态与建议命令。 |
| `firstRun()` | 五步快速上手流程，每步附带可执行命令文本。 |
| `installPlan(modules)` | 按依赖顺序生成的 `dsh plugin --profile web add ...` 命令清单（支持包名、产品名或服务名）。 |

## Agent 工具

| 工具 | 参数 | 返回 |
| --- | --- | --- |
| `help_doctor` | 无 | 环境健康报告、缺失模块清单与安装建议（仅当 Node 达标且无缺失模块时 `ok: true`）。 |
| `help_first_run` | 无 | 五步快速上手指引（安装 Check、生成运行日志、比对差异、安装 Allow/Act、查看组合配置）。 |
| `help_install_plan` | `modules: string[]` | 去重且依赖安全排序后的命令与说明（`executes: false`，空数组返回空计划与提示，未知名称抛 `E_INVALID_ARGUMENT`）。 |

三个工具均为只读，返回无损 JSON 文本。`help_install_plan` 会确保 `Check` 优先、`Allow` 排在 `Act` 之前。

## 职责边界

- **不执行安装**：仅输出命令建议，不派生任何进程，返回体恒含 `executes: false`。
- **不访问网络**：不请求 npm 源、插件市场或更新接口。
- **不写入用户数据**：不修改配置档、凭据、会话或磁盘文件，仅读取 `ctx` 与 `DSH_VERSION`。
- **无隐藏状态**：每次调用均基于当前上下文即时重算。

## 测试

```sh
cd packages/help
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
