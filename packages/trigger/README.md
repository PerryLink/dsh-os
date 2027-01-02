# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的内存事件触发织网，支持去重、条件 DSL、冷却时间以及 `agent` / `fs` / `webhook` 三类真实事件源（仓库当前版本：`0.4.1`；npm 登记版本：`0.4.0`；未发布的仓库版本并非 npm 最新版）。

**Trigger 通过 `ctx.triggers` 与七个 `trigger_*` 工具将事件路由至动作：提供带去重的至少一次语义、按触发器隔离的 `cooldownMs` 冷却、2 KiB 上限脱敏载荷投影以及事件源污染标记传播。**

**与 DeepSeek 无关。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标，本包为独立社区插件。

## 安装

```sh
dsh plugin --profile web add dsh-trigger
```

纯 ESM，零运行时依赖，要求 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.triggers` 与执行语义

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- 纯内存运行，支持去重（at-least-once with dedupe）、条件 DSL 与单触发器 `cooldownMs`。
- `runs()` 仅保存 2 KiB 上限的脱敏 `payload` 投影与展示用 `path`，避免大载荷撑爆审计记录。

## 内置真实事件源

- **`agent`**：监听 `session/event`、`agent/error` 与 `agent/status`。
- **`fs`**：基于 `ctx.fs.watch` 的非递归快照差分，默认防抖 `debounceMs: 300`。
- **`webhook`**：挂载 `POST /os-trigger/<token>` 于 `ctx.webServer`，默认仅限回环访问（除非设置 `allowNonLoopback: true`），限制 `maxBodyBytes: 262144` 与防重放窗口 `replayWindowMs: 300000`，支持通过 `secretEnv` 校验 HMAC 请求头 `x-dsh-trigger-signature-256`。

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `trigger_register` | 注册带事件匹配、条件 DSL 与 `cooldownMs` 的触发器 |
| `trigger_list` | 列出已注册触发器 |
| `trigger_fire` | 手动触发一次事件（无污染标记） |
| `trigger_runs` | 查看近期触发执行记录与 2 KiB 脱敏载荷投影 |
| `trigger_sources` | 列出 `agent` / `fs` / `webhook` 事件源状态 |
| `trigger_source_start` | 启动指定事件源 |
| `trigger_source_stop` | 停止指定事件源 |

## 安全与污染传播

- 所有由事件源驱动的运行记录及其存储载荷投影均携带 `tainted: true` 与 `taintSource`；仅手动调用 `trigger_fire` 保持非污染状态。
- `webhook` 默认仅接受本机回环请求，并通过 HMAC 签名与 `replayWindowMs` 防重放保护入口。

## 测试与许可

```sh
cd packages/trigger
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
