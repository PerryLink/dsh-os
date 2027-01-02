# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的只读白名单文件系统快照清单与恢复计划生成器（仓库当前版本：`0.2.2`，npm 已登记版本：`0.2.1`；未发布版本不代表 npm 最新版）。

`dsh-timecapsule`（产品名 **Backup**）是一个**只读清点与计划工具，而非备份执行引擎**：它记录文件元数据清单、对比两份清单并输出恢复计划（将新增、覆盖或删除哪些路径），**从不复制、移动、删除或写入目标目录**。所有快照根目录与恢复目标必须位于 `allowedRoots` 之内，默认排除敏感路径，硬上限不可被调用方抬高，并记录不含文件名的快照审计日志。

> npm 上的 `dsh-backup` 属于其他项目；本模块以 `dsh-timecapsule` 发布。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-timecapsule
```

通过 `cordis.patch.yml` 挂载并提供 `ctx.backup`。零第三方运行时依赖，支持 Node.js 22.19+（或 24.9+），无需构建步骤。

## 宿主服务与配置

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // 默认 [process.cwd()]
  maxFiles: 10_000,               // 硬上限 10,000
  maxBytes: 100 * 1024 * 1024,    // 硬上限 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // 硬上限 10 MiB
  excludeSensitive: true,         // 默认排除敏感路径
  exclude: ['**/*.tmp'],          // 追加排除规则
  hash: 'sha256',                 // 可选，默认不读取文件内容
})
```

`ctx.get('backup')` 提供 `snapshot`、`list`、`get`、`audit`、`diff`、`planRestore`、`forget` 方法。快照账本与审计记录仅保存于进程内存中。

## 快照、对比与恢复计划

- `snapshot({ root, include?, exclude? })` — 递归读取元数据，生成 `dsh.backup.snapshot/v1` 清单（按 POSIX 相对路径排序，记录符号链接目标但不跟随，跳过特殊文件）。
- `diff(idA, idB)` — 按相对路径 `rel` 比较两份清单，返回 `added`、`removed`、`changed` 及字段变化详情；不写入任何文件。
- `planRestore(id, { target })` — 生成只读 `dsh.backup.plan/v1`（`execute: false`），列出 `add`、`overwrite`、`delete` 绝对路径；目标目录不存在时按空目录计算且不创建目录。
- `audit(count?)` — 返回最近最多 200 条快照审计记录（不含文件路径或文件名列表）。

## 路径安全、敏感排除与硬上限

- `root` 与 `target` 必须为绝对路径，禁止 `..` 与 NUL 字节，经 `realpath` 校验位于 `allowedRoots` 内；系统根目录 `/` 与用户主目录永不允许作为根目录或目标（`E_FORBIDDEN_ROOT`）。
- 默认排除敏感与噪声路径：`**/.ssh`、`**/.env*`、`**/credentials*`、`**/*.pem`、`**/*.key`、`**/id_rsa*`、`**/.git`、`**/node_modules`（Agent 工具无法关闭）。
- 硬上限：`maxFiles` 10,000（含常规文件与符号链接）、`maxBytes` 100 MiB、`maxFileBytes` 10 MiB；超出即失败关闭返回 `E_LIMIT`。

## Agent 工具与错误码

| 工具 | 参数 | 返回值 |
| --- | --- | --- |
| `backup_snapshot` | `root`（必填）、`include?`、`exclude?` | 快照清单 |
| `backup_diff` | `idA`、`idB`（必填） | `diff()` 报告 |
| `backup_plan_restore` | `id`、`target`（必填） | `planRestore()` 报告 |

错误码：`E_INVALID_ARGUMENT`、`E_NOT_FOUND`、`E_LIMIT`、`E_OUTSIDE_ROOT`、`E_FORBIDDEN_ROOT`、`E_UNAVAILABLE`。

## 测试

```sh
cd packages/backup
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
