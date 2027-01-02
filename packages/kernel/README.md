# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 `dsh-os` 的薄能力内核：描述符协议、注册表、旧工具桥、六个 `os_*` 动词、Allow 授权桥、内容哈希污点门与可选幂等日志（仓库当前版本：`0.6.1`，npm 已登记版本：`0.6.0`；未发布版本不代表 npm 最新版）。

`dsh-os-kernel` 是路由与协议层，而非操作系统实现：它不保存剪贴板、不打开窗口、不执行检查、不写业务文件。各模块保持独立服务、存储与测试，可单独安装与卸载。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-os-kernel
```

零第三方运行时依赖，纯 ESM，支持 Node.js 22.19+（或 24.9+）。

## 核心能力

1. **描述符协议**：`validateDescriptor()` / `normalizeDescriptor()` 校验并规范化能力描述符（`id`、`title`、`summary`、`whenToUse`、`whenNotToUse`、`inputSchema`、`risk`、`permissions`、`handler` 等）。
2. **注册表与 `KernelService`**：支持 `register`、`list`、`search`、`resolve`、`invoke`、延迟加载条目、冲突报错 `E_CONFLICT`、9 类标准化错误 `E_*`，以及 `refreshLegacy({ scope })` 与 `stats()`。
3. **六个网关动词**：`os_find`（检索能力卡片）、`os_do`（执行并返回 `os.result/v1`）、`os_request`（向 `ctx.allow` 申请 `cap:<id>` 或 `cap:<id>:tainted`）、`os_observe`（刷新并单次消费缓存授权）、`os_help`（规划步骤与风险）、`os_status`（输出模块、`legacy` / `capabilities` 计数与健康状态）。

## 权限桥与内容哈希污点门

- **Allow 权限桥**：统一使用 `cap:<descriptor.id>`（如 `cap:act.fs.write`）贯通 `os_request` → `os_observe`（单次消费并按 `subject + id + args 指纹` 缓存）→ `os_do`，不存储明文参数。
- **内容哈希污点门**：对 `snip_get`、`seek_resolve`、`trigger_runs` 及携带 `taintToken` 的返回文本计算 SHA-256 摘要（内存中最多保留 256 条摘要，不记录明文）。当 `act.fs.write` 写入已登记摘要时，除基础授权外还须具备 `cap:act.fs.write:tainted` 授权或有效期内（5 分钟、单次使用）的 `taintToken`，否则返回 `E_DENIED`（`subcode: "grant_required"`）。该门禁仅针对精确文本复用，不替代宿主级来源追踪或沙箱。

## 幂等日志与仅网关挂载

- **幂等日志**：`os_do` 内存复用 `idempotencyKey`；配置 `stateFile` 后以 `0600` 权限原子写入最多 500 条 `{ argsHash, result }`（不落盘原始参数），同键异参返回 `E_CONFLICT`。
- **仅网关挂载**：在作用域挂载（agent preset 或 `agent.ctx`）中启用 `gatewayOnly: true` 可通过 `ctx.tools.restrict` 隐藏非 `os_*` 工具，同时旧工具桥仍从全局视图枚举 `legacy.<tool>` 供 `os_find`/`os_do` 调用；全局挂载会失败关闭。旧宿主不支持 `schemas`/`get` 时可用 `legacyTools` 显式传入。

## 挂载与旧工具桥

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // 可选：首次 os_find / os_status 会延迟触发
```

`refreshLegacy({ scope })` 自动跳过 `os_*`，将其他工具以 `fromTool()` 适配为 `legacy.<tool>`（描述符始终优先于旧工具，不抢占已有别名），并统一封装为 `os.result/v1` 信封。

## 职责边界

- **薄内核**：无业务模块、无网络访问；唯一可选持久化为 `stateFile` 幂等日志。
- **模块解耦**：内核不导入任何业务模块；各模块可在无内核时独立运行。
- **独立封装**：零运行时依赖，内置 `lib/envelope.js` 镜像 `os.result/v1`。

## 测试

```sh
cd packages/kernel
node --test
```

## 许可证

MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
