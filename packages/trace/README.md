# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可审计内存长期记忆治理协议（`dsh-memory-protocol/v1`、`trace/1`），支持出处追踪、置信度冲突保护、敏感脱敏与 `dsh://` 引用校验（仓库当前版本：`0.3.1`；npm 登记版本：`0.3.0`；未发布的仓库版本并非 npm 最新版）。

**Trace 通过 `ctx.trace` 与七个 `trace_*` 工具为长期记忆增加治理护栏：每条记忆均记录来源出处与 `ttlMs` 过期时间，低置信度写入触发冲突保护，遗忘后仅保留无正文墓碑，并可与 `dsh-memento` 和 `dsh-seek` 协同工作。**

**与 DeepSeek 无关。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标，本包为独立社区插件。

## 安装

```sh
dsh plugin --profile web add dsh-record
```

纯 ESM，零运行时依赖，要求 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.trace` 与治理规则

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **出处与过期**：遵循 `dsh-memory-protocol/v1`（`trace/1`），记录来源、时间戳与 `ttlMs` 自动过期。
- **冲突保护与脱敏**：低置信度覆盖返回 `trace_confidence_too_low`（显式传入 `force: true` 方可覆盖）；`sensitivity: 'secret'` 自动脱敏为 `[redacted]`；`forget` 仅保留不含原文的墓碑记录；支持 `trace-export-v1` 导出格式。

## Memento 桥接与 `dsh://` 引用校验

- **`dsh-memento` 只读桥**：提供 `importFromMemento`、`exportToMemento` 与按需调用的 `registerAdapter()`，便于在治理账本与 Memento 之间迁移。
- **证据引用校验**：当宿主挂载 `dsh-seek` 时，可通过 `ctx.evidence.resolve` 校验记忆附带的 `dsh://` 引用，受 `verifyRefs`、`refVerifyMode` 与 `verifyTimeoutMs`（默认 `10000`）控制。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `trace_remember` | 写入或更新带出处、置信度与敏感度标记的记忆 |
| `trace_search` | 检索活跃记忆账本 |
| `trace_forget` | 遗忘指定记忆并留下无正文墓碑 |
| `trace_list` | 列出当前记忆条目与治理状态 |
| `trace_import_memento` | 从 `dsh-memento` 导入记忆记录 |
| `trace_export_memento` | 将治理记忆导出为 `trace-export-v1` / Memento 格式 |
| `trace_adapter_status` | 查看 Memento 适配器与引用校验状态 |

## 安全与边界

- 纯内存账本，进程退出后不自动落盘；敏感条目（`sensitivity: 'secret'`）在展示与导出路径中被脱敏为 `[redacted]`。
- 遗忘操作清除正文并保留不可逆墓碑，避免已遗忘内容重新浮现。

## 测试与许可

```sh
cd packages/trace
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
