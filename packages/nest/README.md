# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的版本化工作区配置档账本：统一记录上下文、权限预设、环境引用与会话默认值（仓库当前版本：`0.1.2`，npm 已登记版本：`0.1.1`；未发布版本不代表 npm 最新版）。

**本模块定位为已校验的版本化配置档账本（ledger），而非运行时策略执行器。** 它支持版本化存取、`diff` 变更预览与一步继承解析（`global` → 工作区）；尚不从磁盘自动发现 `nest.profile.yml`，也不直接向 DSH 会话、沙箱或环境变量下发配置。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-nest
```

纯 ESM，零第三方运行时依赖，支持 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// 或独立实例化（可选 stateFile 持久化）：
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // 仅读取，合并 global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // 预览字段变化，不写入
```

提供 `set`、`get`、`list`、`resolve`、`diff`、`remove` 六个方法；未传入 `stateFile` 时全部数据仅保存在进程内存中。

## 配置档模式与继承

- **字段校验**：支持 `path`（规范化绝对路径或 `"global"`）、`title`、`contextFiles`、`permissionPreset`、`envProfile`（引用标识，不存明文密钥）、`defaults`（`{ model?, reasoning? }`）、`skills`、`lifecycle`（`{ ttlDays?, archiveAfterDays? }`）、`owners` 与 `version`（≥ 1 整数）。相对路径、NUL 字符、未知字段或负天数均抛带稳定 `code` 的错误。
- **一步继承（`resolve`）**：`GLOBAL`（`"global"`）作为基础档，标量字段由工作区覆盖，`contextFiles`/`skills`/`owners` 按全局优先去重求并集，`defaults`/`lifecycle` 浅合并；若两者均不存在则抛 `E_NOT_FOUND`。

## 版本控制、差异预览与持久化

- **乐观版本控制**：新档默认 `version: 1`，每次 `set()` 整体替换记录并递增 1 步；过期或不合法版本抛 `E_VERSION` 且原记录保持不变。
- **`diff(path, patch)`**：按 `set()` 同等规则校验并规范化输入，返回 `{ path, created, hasChanges, changes, current, next }` 而不写入。
- **原子持久化**：配置 `stateFile` 后，每次变更经临时文件 + `rename` 以 `0600` 权限原子落盘（父目录 `0700`），内容为明文未加密 JSON；快照损坏时抛 `E_STATE_INVALID`。

## Agent 工具

| 工具 | 参数 | 返回 |
| --- | --- | --- |
| `nest_set` | `path`（必填）、`profile`（必填对象） | `{ profile }` |
| `nest_get` | `path`（必填） | `{ profile }`（不存在抛 `E_NOT_FOUND`） |
| `nest_list` | 无 | `{ profiles }` |
| `nest_diff` | `path`（必填）、`patch` | `diff()` 结果 |
| `nest_remove` | `path`（必填） | `{ path, removed }` |

所有工具均接受 `"global"`，且仅操作 Nest 账本，不改动工作区文件、授权或环境变量。

## 职责边界

- 不扫描 `nest.profile.yml` 或监听文件系统；不执行沙箱/权限强制；不调用 Root、Allow 或 Check；无网络 I/O、后台定时器、加密或多机同步。

## 测试与许可证

```sh
cd packages/nest
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
