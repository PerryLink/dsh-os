# dsh-os-kit — 一键安装并挂载六个核心 dsh-os 模块

`dsh-os-kit` 是纯依赖型 Cordis 元套件，通过一条命令同时安装并挂载 `dsh-act`、`dsh-allow`、`dsh-snip`、`dsh-canary`、`dsh-os-kernel` 与 `dsh-os-shell` 六个核心模块，不含任何业务代码。

## 核心亮点

- **一条命令齐装**：`dsh plugin --profile web add dsh-os-kit` 自动拉取并单次 `insert` 挂载六个核心模块。
- **保留独立演进**：声明兼容语义化版本范围，不覆盖各模块默认值，卸载套件不影响单独安装的直接依赖。
- **纯元套件设计**：标记 `"kit": true`，零业务代码、零冗余配置，与 DeepSeek 无隶属关系。
