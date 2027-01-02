# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的只读上下文提供者协议（仓库当前版本：`0.1.2`，npm 已登记版本：`0.1.1`；未发布版本不代表 npm 最新版）。

`dsh-scene`（产品名 **Context**）提供 `ctx.context` 提供者注册表与并行快照契约：每个提供者可返回 `app`、`window`、`selection`、`clipboard`、`files` 的任意子集，`snapshot()` 按提供者名称合并并隔离单点失败。本版本仅包含提供者协议与显式标记的合成演示提供者，**不读取操作系统剪贴板**（剪贴板历史由 `dsh-snip` 负责），也不执行真实窗口/选区抓取。

> npm 上的 `dsh-context` 属于其他作者项目，因此本模块以 `dsh-scene` 发布。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-scene
```

通过 `cordis.patch.yml` 挂载并提供 `ctx.context`。支持 Node.js 22.19+（或 24.9+），零第三方运行时依赖，无需构建步骤。

## 服务与快照

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- 并行调用所有选定提供者的 `get()`，按提供者名称归并结果并深拷贝载荷。
- 单个提供者失败不会导致整体快照失败，错误以 `{ provider, code, message }` 记录在 `errors` 中（未知错误映射为 `E_UNAVAILABLE`，非对象返回映射为 `E_STATE`，未知字段映射为 `E_INVALID_ARGUMENT`）。
- 重复注册同名提供者抛出 `E_CONFLICT`，查询未注册名称抛出 `E_NOT_FOUND`。

## 提供者协议（Provider protocol）

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` 与 `get` 函数必填；`get()` 不接收参数并返回上述 5 个字段的任意子集，`undefined` 字段自动丢弃。本模块不声明 OS 能力、不直接访问操作系统。

## Agent 工具

| 工具 | 参数 | 返回值 |
| --- | --- | --- |
| `context_snapshot` | `providers`（可选数组） | `dsh.context.snapshot/v1` 快照对象 |
| `context_providers` | 无 | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | 无 | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` 注册合成 `demo` 提供者（无 OS 访问，不提供剪贴板数据），重复调用保持幂等。

## 边界与范围

- **已包含**：提供者注册/注销、并行快照、单点故障隔离、字段校验与三个 Agent 工具。
- **未包含**：真实活动应用检测、窗口枚举、文本选区读取、OS 剪贴板访问、后台监听器与网络 I/O。

## 测试

```sh
cd packages/context
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
