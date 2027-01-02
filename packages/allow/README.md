# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可撤销能力授权（Grant）与可审计权限中心（仓库当前版本：`0.4.2`，npm 已登记版本：`0.4.1`；未发布版本不代表 npm 最新版）。

`dsh-allow` 提供宿主接口 `ctx.allow` 以及面向模型的 `request`/`wait`/`list`/`check` 工具；默认内存存储，支持可选的原子 JSON 文件持久化（含 `fsync`）。审批采用两步协议：模型只能发起待审批的 `Request`，只有人类可调用 `approve`/`deny` 做出决定，且批准会在同一次原子写入中生成带次数预算（默认 1 次，执行前原子扣减）的 `Grant`。

> **控制面不是沙箱；回合外（out-of-turn）授权由 Grant 承担。** 它记录并回答“谁在什么范围内批准了什么、有效期多久”，无法阻止同进程代码绕过校验，也不替代 DSH 的审批弹窗或 OS 沙箱。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-allow
```

零第三方运行时依赖，无需构建步骤，支持 Node.js 22+。

## 宿主接入与服务 API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| 方法 | 返回值 |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | 待审批 `Request`（`maxUses` 为 `1..100`；传入特权字段报 `E_PRIVILEGED`） |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }`，绑定 `requestHash` 并单次落盘；仅允许收窄 scope 与预算 |
| `deny({ id, by, reason })` | `{ request }`；终态且幂等 |
| `requests({ status?, subject? })` | 按精确 `status`/`subject` 过滤的 `Request[]` |
| `wait(id, { timeoutMs?, subject? })` | 轮询当前 `Request`（默认 5s，上限 25s） |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | 兼容管理路径直接签发 `Grant` |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`；允许时原子消耗 1 次 |
| `revoke(id, { subject }?)` | 撤销 `Grant`（幂等） |
| `list(filter?)` | 过滤查询 `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | 审计事件（默认保留最多 200 条 check 事件、总计 2000 条）与累计统计 |

作用域支持 `*`、前缀通配（`repo:*`）、精确匹配（`repo:src`）及数组覆盖。Grant 默认 TTL 为 24 小时（上限 30 天），Request 默认 TTL 为 10 分钟（上限 30 分钟）。

## Agent 工具

默认暴露工具：`allow_check`、`allow_request`、`allow_wait`、`allow_requests`（模型无法自行签发或批准 Grant）。仅当面向人类的客户端显式配置 `exposeAdminTools: true` 时，才额外注册 `allow_issue`、`allow_approve`、`allow_deny`、`allow_revoke`、`allow_list`。

- `allow_check` — 校验具体 `subject`/`capability`/`scope` 并扣减 1 次预算，返回 `remainingUses`。
- `allow_request` — 创建待审批 `Request`（`maxUses` 默认 1，上限 100）。
- `allow_wait` — 轮询单个请求状态（默认 5s，上限 25s）。
- `allow_requests` — 仅列出指定 `subject` 的待审批请求。

## 持久化

默认纯内存；配置 `config.stateFile` 后，通过同目录 `0600` 临时文件 + `fsync` + 原子 `rename` 持久化 Grants、Requests、计数器与审计日志（格式版本 `2`，兼容 `dsh-os approvals` CLI）。文件损坏或不可读时失败关闭并抛出 `E_STATE`。

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## 安全模型

- **失败关闭（Fail closed）**：未知、越界、过期、已撤销、耗尽或状态异常永不放行；落盘失败自动回滚内存计数。
- **禁止模型自批**：默认工具集无批准/签发能力，`allow_request` 拒绝 `approver`/`by`/`id`/状态/哈希字段。
- **绑定与原子消耗**：`approve` 先验 `requestHash`，默认单次预算，防止同一次授权被重放。
- **拒绝优先与无凭据存储**：不覆盖 DSH 拒绝策略；请勿在 `evidence` 中存放密钥原文。

## 测试

```sh
cd packages/allow
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
