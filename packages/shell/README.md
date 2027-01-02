# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的可选 Web 侧边栏 UI 壳层、视图注册表与所有者专用 JSON HTTP 桥（仓库当前版本：`0.4.1`；npm 登记版本：`0.4.0`；未发布的仓库版本并非 npm 最新版）。

**OS Shell 在不引入前端构建步骤的前提下，为 DeepSeek Harness 提供 `ctx.osShell` 视图注册表、手写 React 客户端包（`ui/client.js`，`dsh.client.platform: "web"`）以及仅限所有者访问的 JSON HTTP 桥。** 侧边栏 **OS** 面板集中展示审批、活动审计、动作调用、剪贴板与自检五个标签页。

**与 DeepSeek 无关。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标，本包为独立社区插件。

## 安装

```sh
dsh plugin --profile web add dsh-os-shell
```

纯 ESM，零运行时依赖，要求 Node.js 22.19+（或 24.9+）；客户端 React 由宿主提供。

## 宿主服务 `ctx.osShell` 与侧边栏视图

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

**OS** 侧边栏面板内置五个视图标签页：

- **Approvals**：对接 `allow.requests`，集中审批或拒绝待决授权请求。
- **Activity**：汇总 `Allow` 与 `Act` 的审计事件流。
- **Act**：以固定主体 `ui:os-shell` 发起受控动作调用。
- **Snip**：检索剪贴板账本条目。
- **Check**：查看最近一次诊断检查结果。

## 所有者专用 HTTP 桥

通过 `ctx.webServer` 暴露仅限所有者访问的 JSON 路由，所有响应均携带 `cache-control: no-store`：

- `GET /api/os-shell/snapshot`、`POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`、`GET /api/os-shell/check/last`
- `GET /api/os-approvals`、`POST /api/os-approvals/:id/approve`、`POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Agent 工具

| 工具 | 用途 |
| --- | --- |
| `os_shell_views` | 列出当前已注册的 OS Shell 视图 |
| `os_shell_open` | 请求打开指定视图 |
| `os_shell_close` | 请求关闭指定视图 |

## 安全与边界

- 仅存内存状态，绝不自行签发权限或自动批准请求。
- Approvals 强制要求真实人工 `by` 标识，拒绝 `agent:`、`session:`、`tool:`、`plugin:`、`ui:` 前缀及自我审批。
- UI 中的 Act 调用固定使用主体 `ui:os-shell`，仍须通过既有权限门禁校验。

## 测试与许可

```sh
cd packages/shell
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`：`>=0.2.1-rc.2 <0.5.0-0`）。
