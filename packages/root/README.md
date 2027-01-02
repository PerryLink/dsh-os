# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 面向 DeepSeek Harness 的命名、可解释环境配置档账本（仓库当前版本：`0.1.4`，npm 已登记版本：`0.1.3`；未发布版本不代表 npm 最新版）。

**Root 仅作为环境配置账本与解释器，绝不读写 `process.env`。** `ctx.env` 与五个 `root_*` 工具负责记录命名环境配置档（含继承、拒绝规则与逐键来源），并解析出单一有效视图；它不修改当前进程、Shell、子进程、代理或 `.env` 文件。

**与 DeepSeek 无隶属关系。** DeepSeek 与 DeepSeek Harness 为其各自所有者的商标。本包为独立社区开源项目。

## 安装

```sh
dsh plugin --profile web add dsh-runtime-env
```

纯 ESM，零第三方运行时依赖，支持 Node.js 22.19+（或 24.9+）。

## 宿主服务 `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

提供 `set`、`get`、`list`、`remove`、`resolve(name, { layer }?)` 与 `explain(name, key)`，均返回深拷贝或结构化来源说明。

## 配置档模式与解析

- **字段校验**：变量名须匹配 `^[A-Z_][A-Z0-9_]*$`；`vars` 会筛查疑似密钥（命中抛 `secret_in_vars`，应改用 `secretRefs` 引用名）；`proxy` 禁止嵌入用户名/密码；`deny` 支持大小写不敏感通配符（`A-Z a-z 0-9 _ . * -`，最长 128 字符）；未知字段直接拒绝。
- **继承与可见性上限**：`resolve()` 按根祖先到目标顺序合并 `vars`/`secretRefs`、`proxy`（逐字段）、`pathPrepend`（去重保序）与 `deny`（并集剔除并记入 `denied`）。`{ layer }` 按 `user < workspace < agent` 限制可见性，越权抛 `layer_forbidden`；`explain()` 对被拒绝键绝不暴露其值。

## 持久化

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

配置 `stateFile` 后每次 `set`/`remove` 以 `0600` 权限原子落盘（写失败自动回滚内存变更）；格式为 `{ "version": 1, "profiles": [...] }`，损坏状态抛 `state_invalid`。

## Agent 工具

| 工具 | 说明 |
| --- | --- |
| `root_set` | 创建或替换配置档（固定存为 `trust: agent`、`scope: agent`） |
| `root_get` | 读取单个配置档（不存在抛 `profile_not_found`） |
| `root_list` | 列出所有配置档 |
| `root_resolve` | 在 `agent` 可见性上限下解析配置档（不接受 `layer` 参数） |
| `root_explain` | 在 `agent` 上限下解释单键来源、覆盖链或拒绝原因 |

## 职责与安全边界

- 不注入环境变量、不安装代理、不解析真实凭据；`root_set` 无法创建高于 `agent` 信任级的配置档；`vars` 密钥筛查为尽力防御，不能替代专用凭据库。

## 测试与许可证

```sh
cd packages/root
node --test
```

许可证：MIT。

## DSH 兼容性

- 已适配 **DeepSeek Harness `0.4.0-rc.1`**（Cordis 4.x 生命周期与插件契约，`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
