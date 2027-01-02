# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的强类型动作注册表与 Agent 动作总线（仓库当前版本：`0.7.1`，npm 已登记版本：`0.7.0`；未发布版本不代表 npm 最新版）。

`dsh-act` 是**动作总线（action bus）**而非仓库任务运行器：插件只需注册一次强类型的 `ActionDescriptor`，人类、Agent 与前端即可通过同一注册表和同一套授权校验、预览（preview）与撤销（undo）管线调用相同动作。内置动作兼容 `echo` / `now` / `list`，并提供 `fs.read` / `fs.write` / `fs.list` / `fs.undo` 四个文件系统动作，以及污点写入双授权门禁与有界 `os.result/v1` 返回信封。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-act
```

纯 ESM，支持 Node.js 22+，零第三方运行时依赖，无需构建步骤。

## 配置

挂载插件时可传入可选配置对象：

```js
apply(ctx, {
  workdir: '/home/me/project', // 绝对路径白名单根目录，默认 process.cwd()
  maxReadBytes: 256 * 1024,    // 默认 256 KiB
  maxWriteBytes: 1024 * 1024,  // 默认 1 MiB
})
```

`workdir` 在挂载时通过 `realpath` 规范化，且必须为已存在的目录；所有文件系统动作均被限制在该目录树内。

## 内置动作

| id | 风险 | 参数 | 返回值 |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id、title、risk、description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` 输出受 `maxReadBytes`（默认 256 KiB）限制，单次调用的 `maxBytes` 只能降低不能提高上限。
- `fs.write` 采用同目录临时文件写入并原子重命名（rename），超出 `maxWriteBytes` 时返回 `E_TOO_LARGE`；污点调用还需额外的 `:tainted` 授权。
- `fs.list` 返回绝对路径，`limit` 默认 200、上限 1000；`recursive: true` 仅递归真实子目录，不跟随符号链接。
- `act_list` 返回每个动作的 `risk`，便于调用方提前判断是否需要申请 Grant。

## 路径安全

每个 `path` 参数均须满足以下全部条件：

1. 必须为绝对路径（相对路径返回 `E_PATH`）。
2. 不含 NUL 字节与 `..` 路径段。
3. 经 `realpath` 规范化后位于 `workdir` 之下；新建文件时对最深已存在父目录做规范化。
4. 目标或父目录若为逃逸出 `workdir` 的符号链接，直接以 `E_PATH_OUTSIDE` 拒绝。

本机制属于路径约束（containment），而非操作系统级沙箱；它保证通过 `Act` 发起的动作经过校验，但无法阻止同进程内其他插件直接调用 `node:fs`。

## 授权（Grants）

`read` 类动作直接执行；`write` 与 `danger` 类动作先向可选的 `Allow` 服务发起校验：

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

若 `Allow` 服务缺失、校验抛错、结果非允许或缺少 `subject`，`invoke()` 默认失败关闭（fail closed），返回 `grant_required` 且不执行动作；若 `Allow` 暴露了 `request` 方法，拒绝结果会附带 `allow_request` 提示。

## 污点写入（Tainted writes）

当调用方或宿主设置 `meta.tainted === true` 或传入非空 `meta.taintToken`（例如来自 `snip_get`）时，`invoke()` 按顺序执行两次授权校验：

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

任一授权缺失均返回 `grant_required` 并标注缺失的 `capability`（污点拒绝额外携带 `tainted: true` 与 `allow_request` 提示）。`preview: true` 在授权校验之前执行且不写入磁盘。该机制是最小化双授权门禁，而非完整污点追踪。

## 预览（Preview）

写入前可在不申请授权、不触碰磁盘的前提下预览行级差异：

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

预览会校验路径、文本与字节上限并计算行级 diff，不会创建、写入或重命名任何文件。

## 撤销（Undo）

成功的 `fs.write` 会返回一次性 `undoToken`：

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- 已有文件原子恢复原内容；新建文件则删除该文件。
- 令牌为随机 UUID，有效期 5 分钟，仅存于内存（最多 16 条 / 单条上限 1 MiB）。
- 恢复前会重新校验路径并比对文件哈希；若期间被外部修改，返回 `E_UNDO_STALE` 且不改动文件。

## 服务 API

插件通过 `ctx.provide('act', ...)` 暴露 `ctx.act`：

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

常见文件系统错误码：`E_INVALID_ARGUMENT`、`E_PATH`、`E_PATH_OUTSIDE`、`E_TOO_LARGE`、`E_NOT_FILE`、`E_NOT_DIR`、`E_NOT_FOUND`、`E_UNDO_TOKEN`、`E_UNDO_STALE`、`E_WORKDIR`。

## Agent 工具

- `act_list` — 只读；可选 `query` 参数，返回 `os.result/v1` 信封（`summary`/`page`/`next`）及兼容的 `actions` 数组。
- `act_invoke` — 必填 `id`，可选 `args`、`preview`、`tainted`、`taintToken`；非只读动作仍须通过 `Allow` 校验。

## 测试

```sh
cd packages/act
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
