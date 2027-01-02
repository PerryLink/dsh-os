# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 一条命令安装并挂载六个核心 `dsh-os` 模块：Act、Allow、Snip、Check、Kernel 与 Shell（仓库当前版本：`0.10.2`，npm 已登记版本：`0.10.1`；未发布版本不代表 npm 最新版）。

`dsh-os-kit` 是纯依赖型 Cordis 元套件（meta bundle），不包含任何业务代码、服务或 Agent 工具；其 `index.js` 仅保留空入口以符合包规范，所有能力均由以下六个独立版本化模块提供：

| 模块 | npm 包名 | 宿主服务 |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 一次安装全部六个模块

```sh
dsh plugin --profile web add dsh-os-kit
```

套件依赖会拉取全部六个模块，并通过 `cordis.patch.yml` 的单次 `insert` 挂载；套件本身不携带 `config`，各模块保留默认值并可按 id 在配置档中覆盖。

## 按需单独安装

每个模块均独立发布，也可仅安装所需子集：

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

移除套件不会影响你单独安装的直接依赖模块；仅作为套件间接依赖引入的模块可随套件一并清理。

## 依赖例外说明

`dsh-os` 模块契约禁止普通模块声明运行时依赖；**Kit 是显式声明的例外**（清单含 `"kit": true`），不含运行时逻辑，其六项 `dependencies` 对应上述六个模块并采用兼容语义化范围：`dsh-act ^0.7.0`、`dsh-allow ^0.4.0`、`dsh-snip ^0.4.0`、`dsh-canary ^0.4.0`、`dsh-os-kernel ^0.6.0`、`dsh-os-shell ^0.4.0`。

## 运行要求

Node.js 22.19+（或 24.9+）及 DSH `>=0.2.1-rc.2 <0.5.0-0`。

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
