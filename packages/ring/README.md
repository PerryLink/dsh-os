# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的审批 SLA、确认、升级与不可变审计回执模块，支持按需启用且受 Allow Grant 门控的 webhook/ntfy 外发（仓库当前版本：`0.4.1`，npm 已登记版本：`0.4.0`；未发布版本不代表 npm 最新版）。

**Ring 是审批 SLA 账本，而非通知应用，也不支持远程审批。** 默认完全离线：不启用任何渠道、不配置 URL、不打开网络套接字，所有步骤均记录为本地不可变回执。确认（`ack`）不等于批准，`ring_notify` 仅作提醒，最终放行仍由 Web/宿主审批入口完成。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-ring
```

零第三方运行时依赖，纯 ESM，支持 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. 宿主侧签发外发授权（Ring 自身永不签发 Grant）
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. 显式配置渠道（配置本身不产生网络 I/O）
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

提供 `raise`、`configureChannels`、`channels`、`notify`、`tick`、`ack`、`escalate`、`resolve`、`list`、`get` 与 `receipts` 方法。

## 通知渠道与 Grant 门控外发

- **默认离线**：渠道注册表初始为空；可通过插件配置 `channels` 或 `configureChannels({ webhook?, ntfy?, console? })` 显式开启。`webhook` 支持 HMAC `X-Ring-Signature: sha256=<hex>` 与 5 秒超时；`ntfy` 默认指向 `https://ntfy.sh`；`console` 仅输出到本地标准输出。载荷不含理由、工具参数、路径、密钥或审批回调。
- **Grant 门控**：每次外发前调用 `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })`。`requireGrant` 默认为 `true`（仅测试/迁移可设 `false`），自动 `tick()` 使用插件配置的 `subject`，无授权时写入 `blocked` 回执而非外发；`notify()` / `ring_notify` 缺少主体抛 `E_INVALID_ARGUMENT`，缺少授权抛 `E_DENIED`（`subcode: 'grant_required'`）且不写回执。

## SLA 状态机与不可变回执

- **默认阶梯**：`t0 = 0 s (local)`、`t1 = 3 min (local)`、`t2 = 10 min (webhook)`、`t3 = 30 min (voice)`，60 分钟过期（`expired`）。已 `ack` 事项停止自动升级；过期事项仅能经显式 `escalate(id, { to })` 重新唤起并标为 `late`；每次 `tick` 最多补发一条最高到期级别升级。
- **不可变回执**：`kind` 含 `delivery`、`blocked`、`escalation`、`ack`、`decision`、`expiry`，附稳定 `dedupeKey`（`<caseId>:t<level>:<channel>`），冻结追加存储并返回防御性副本。

## Agent 工具

| 工具 | 参数 |
| --- | --- |
| `ring_raise` | `source`，可选 `risk`、`ttlMs`、`escalationChain` |
| `ring_ack` | `id`、`by` |
| `ring_escalate` | `id`，可选 `to` |
| `ring_list` | 可选 `status` |
| `ring_receipts` | `id` |
| `ring_channels` | 无 |
| `ring_notify` | `id`，可选 `channel`（主体仅转发 `exec.subject`） |
| `ring_tick` | 可选 `at`（毫秒时间戳） |

刻意不提供面向模型的 `ring_resolve`，确保审批结论只能由人工/宿主入口记录。

## 错误码

| 错误码 | 含义 |
| --- | --- |
| `E_STATE` | 非法状态流转（如对已关闭/过期事项直接 `ack` 或 `resolve`） |
| `E_NOT_FOUND` | 未知事项 `id` |
| `E_INPUT` | 参数、风险、状态、时间戳、升级目标或渠道配置非法 |
| `E_INVALID_ARGUMENT` | `requireGrant` 开启时调用 `notify()`/`ring_notify` 未提供 `subject` |
| `E_DENIED` | 缺少有效的 `ring:notify` Grant（含 `subcode: 'grant_required'`） |
| `E_TTL` / `E_CHAIN` | 非法 `ttlMs` 或非法/重复升级链 |
| `E_UNAVAILABLE` | 渠道未配置、投递失败或超时 |

## 职责边界

- 无持久化、无遥测、无入站 Web 服务、无远程审批、无自动联网；外发超时默认限制 5 秒且失败永不转化为审批结论。

## 测试与许可证

```sh
cd packages/ring
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
