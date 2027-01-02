# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Shell opcional de barra lateral web, registro de visões e ponte HTTP JSON exclusiva do proprietário para o DeepSeek Harness (versão atual no repositório: `0.4.2`; versão registrada no npm: `0.4.1`; versões não publicadas do repositório não são a última do npm).

**OS Shell fornece um registro de visões `ctx.osShell`, um pacote cliente React escrito à mão (`ui/client.js`, `dsh.client.platform: "web"`, sem etapa de build) e uma ponte HTTP JSON exclusiva do proprietário.** Seu painel lateral **OS** reúne Approvals, Activity, Act, Snip e Check.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+); o host fornece React para o cliente.

## Serviço de host `ctx.osShell` e visões laterais

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

O painel lateral **OS** traz cinco abas:

- **Approvals**: conecta-se a `allow.requests` para revisar solicitações pendentes.
- **Activity**: exibe o fluxo combinado de auditoria de Allow e Act.
- **Act**: executa ações controladas sob o sujeito fixo `ui:os-shell`.
- **Snip**: pesquisa entradas no registro da área de transferência.
- **Check**: inspeciona o último resultado de diagnóstico.

## Ponte HTTP exclusiva do proprietário

Expõe rotas JSON exclusivas do proprietário em `ctx.webServer` com `cache-control: no-store`:

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `os_shell_views` | Listar visões registradas no OS Shell |
| `os_shell_open` | Solicitar abertura de uma visão registrada |
| `os_shell_close` | Solicitar fechamento de uma visão aberta |

## Segurança e limitações

- Apenas em memória; nunca emite permissões nem aprova solicitações automaticamente.
- Approvals exige um identificador humano `by` e rejeita prefixos `agent:`, `session:`, `tool:`, `plugin:`, `ui:` bem como autoaprovação.
- Chamadas Act da UI executam com o sujeito fixo `ui:os-shell` e continuam sujeitas às regras de autorização existentes.

## Testes e licença

```sh
cd packages/shell
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
