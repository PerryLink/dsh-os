# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的跨源证据检索与可验证 `dsh://` 引用解析协议（仓库当前版本：`0.5.1`；npm 登记版本：`0.5.0`；未发布的仓库版本并非 npm 最新版）。

**Seek 通过 `ctx.evidence` 与四个 `seek_*` 工具聚合多来源证据，为每条命中生成可验证的 `dsh://<source>/<id>` 引用，并以 `os.result/v1` 信封返回。** 所有归并命中均带 `tainted: true` 与 `taintSource` 标记，支持 `Promise.allSettled` 局部容错与可选的第一方提供方自动探测。

**与 DeepSeek 无关。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标，本包为独立社区插件。

## 安装

```sh
dsh plugin --profile web add dsh-seek
```

纯 ESM，零运行时依赖，要求 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- 返回标准 `os.result/v1` 信封（`limit` 默认 `10`、上限 `50`，支持 `offset` 与 `timeoutMs` 默认 `10000`）。
- 跨提供方并发查询采用 `Promise.allSettled`，单个提供方失败或超时不会阻断其余结果，错误信息记录于 `errors`。
- 每条归并命中强制标记 `tainted: true` 与 `taintSource`，引用遵循 `dsh://<source>/<id>`（最长 512 字符）。

## 内置第一方提供方

调用 `seek_register_defaults` 或由宿主自动探测时，可按需接入三个第一方提供方：

- **`locator`**：基于 `locator_find`（内容模式）与 `locator_resolve`（元数据模式）；强制 fail-closed `pathPrefix=<cwd>`，缺少 `cwd` 时返回 `E_UNAUTHORIZED`。
- **`memento`**：仅查询 `ctx.memory.query` 的 `scope: "user-global"` 与 `agentKey`，绝不跨查 workspace 作用域。
- **`trace`**：接入 `ctx.trace.search`/`list`，仅检索活跃记忆账本，返回 `resolvable: true` 且 `tainted: true`。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `seek_search` | 跨已注册提供方检索证据并返回 `os.result/v1` 分页结果 |
| `seek_resolve` | 按 `dsh://<source>/<id>` 解析单条证据详情 |
| `seek_providers` | 列出当前已注册的提供方及其能力状态 |
| `seek_register_defaults` | 自动探测并注册可用的第一方提供方（`locator` / `memento` / `trace`） |

## 安全与边界

- 所有跨源归并命中均视为不可信数据（`tainted: true`、`taintSource`），供下游策略显式隔离。
- `locator` 严格以当前工作目录为前缀边界（fail-closed）；`memento` 不越权读取 workspace 记忆。
- `timeoutMs` 限制单次检索与解析耗时，避免慢提供方拖垮调用链。

## 测试与许可

```sh
cd packages/seek
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
