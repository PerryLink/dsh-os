# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的通知渠道注册表与本地投递台账（仓库当前版本：`0.1.1`，npm 已登记版本：`0.1.0`；未发布版本不代表 npm 最新版）。

**当前仅提供路由与投递台账，不含真实外发渠道，数据不出进程。** `ctx.notify` 维护已注册渠道、按规则路由 `send()` 并记录每次尝试（可供 Ring 等模块接入升级通知）。npm 上的 `dsh-notify` 已被其他项目占用，因此本模块以 `dsh-buzz` 发布，产品名为 **Notify**。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-buzz
```

零第三方运行时依赖，纯 ESM，支持 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // 传输由外部适配器自行实现；本包不内置真实渠道
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // 最新在前
ctx.notify.clear()
```

| 方法 | 说明 |
| --- | --- |
| `registerChannel({ name, send })` | 注册适配器并返回 `{ name }`；重名抛 `E_CONFLICT`。 |
| `channels()` | 按注册顺序返回已注册渠道名。 |
| `send({ channel, title, body?, priority?, dedupeKey? })` | 路由通知并返回 `{ delivery, deduped }`；`priority` 支持 `low`/`normal`/`high`/`urgent`（默认 `normal`）；未知渠道抛 `E_UNAVAILABLE` 且不写台账。 |
| `history(limit = 50)` | 返回最新在前的投递记录（上限 1–1000）。 |
| `clear()` | 清空台账与去重记忆并返回 `{ cleared }`，已注册渠道保持挂载。 |

每条投递记录格式为 `{ id, channel, ok, error, at }`，冻结存储且读取返回副本；**适配器抛出异常时记录到台账而不向外抛出**，仅路由或参数错误会 reject。

## 去重与插件配置

- **`dedupeKey` 全局幂等**：默认 5 分钟去重窗口内跨渠道仅投递一次，重复调用返回原 `delivery` 与 `deduped: true` 且不再次调用适配器；失败尝试同样占位；`clear()` 清空去重状态（仅进程内，不持久化）。
- **插件配置**：支持 `dedupeWindowMs`（正数毫秒）与 `now`（测试用时钟函数）。

## Agent 工具

| 工具 | 参数 | 返回 |
| --- | --- | --- |
| `notify_send` | `channel`、`title`，可选 `body`、`priority`、`dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | 无 | `{ channels }` |
| `notify_history` | 可选 `limit` | `{ history }` |

## 错误码

| 错误码 | 含义 |
| --- | --- |
| `E_UNAVAILABLE` | 请求的渠道尚未注册 |
| `E_CONFLICT` | 渠道名已存在 |
| `E_INVALID_ARGUMENT` | 配置、渠道、标题、正文、优先级、去重键或数量上限非法 |

## 职责边界

- 纯路由器与本地台账：无网络访问、无持久化、无遥测、无内置真实渠道适配器；台账仅证明本地已尝试投递，不代表远端已送达。

## 测试与许可证

```sh
cd packages/notify
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
