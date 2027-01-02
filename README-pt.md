# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Uma família de **primitivas de nível de SO para o DeepSeek Harness**: 11 módulos centrais (Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 5 módulos opcionais (Help, Context, Cost, Backup, Notify), além de um contrato enxuto, um shell de UI opcional, uma CLI de catálogo e um kit somente de dependências.

Os módulos permanecem pequenos e independentes: um serviço Host, ≤6 ferramentas de agente, zero dependências em tempo de execução, semver independente e sem importações entre módulos. O contrato (`dsh-os-contract`) e o shell opcional são as únicas camadas compartilhadas; o kit não contém código de negócio.

> **Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Estes são pacotes comunitários independentes, publicados sob licença MIT.

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os hero" width="720">
</p>

![Fluxo de estrutura do dsh-os](docs/assets/dsh-os-flow-v5-light.svg)

![Demo do dsh-os](docs/assets/dsh-os-demo.gif)

[![Cartão de terminal: dsh-check imprime "Check REGRESSION" e sai com 1](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**Executável em 10 minutos:** [`examples/os-kit`](examples/os-kit/README.md) contém duas demos sem dependências — Allow + Act + Snip (negar → Grant de 30 minutos → permitir → revogar → negar) e a porta de regressão Check. `node examples/os-kit/demo.mjs` requer apenas Node 22+; nada é instalado ou publicado.

**Documentação:** [Início rápido](docs/quickstart.md) ·
[Manual de IA](docs/ai-handbook.md) ·
[Avaliação com modelos reais](docs/eval-real.md) (10 cenários, 19/20) ·
[Ponte de aprovação web](docs/presets/web-approval.md) ·
[Arquitetura 0.3](docs/architecture-0.3.md) ·
[Cartões de capacidades de IA](docs/ai-capability-cards.md) ·
[Plano de validação](docs/validation/PLAN.md) ·
[Status de validação](docs/validation/STATUS.md) ·
[Smoke local (0.2.0)](docs/validation/SMOKE.md) ·
[Receitas](docs/recipes/) (porta de CI, escritas de agente, área de transferência) ·
[Solução de problemas](docs/troubleshooting.md).

## Pacotes

| Produto | Pacote | Status | Design |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0 (prova de uma aprovação) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0 (grants de uso único) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0 (captura + taint) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0 (runner + envelope) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0 (payload + taint) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0 (trace + taint) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0 (memento + verificação de refs) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0 (adaptadores macOS/Windows) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0 (entrega controlada por Grant) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 opcional | diagnóstico de instalação / primeira execução |
| **Context** | `dsh-scene` | 0.1.0 opcional | protocolo de provedor de contexto |
| **Cost** | `dsh-price` | 0.1.0 opcional | adaptador para `dsh-cost-meter` |
| **Backup** | `dsh-timecapsule` | 0.2.0 opcional | plano de snapshot / restauração com lista de permissão |
| **Notify** | `dsh-buzz` | 0.1.0 opcional | registro de canais / roteador de atenção |
| **Shell** | `dsh-os-shell` | 0.4.0 opcional | aprovações/atividade seguras contra injeção |
| **CLI** | `dsh-os-cli` | 0.2.0 ferramenta | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 biblioteca | protocolos de result/error/handle |
| **Kit** | `dsh-os-kit` | 0.10.0 metapacote | instala os 6 módulos mais recentes |
| **Kernel** | `dsh-os-kernel` | 0.6.0 núcleo | ponte limpa de uma aprovação |
| **MCP** | `dsh-os-mcp` | 0.2.0 ferramenta | somente leitura por padrão + caminho de aprovação de escrita |
| **A2A** | `dsh-os-a2a` | 0.1.0 ferramenta | protótipo de cartão de agente + protocolo de tarefas |

**Todos os pacotes são sem scope (unscoped).** Onde o nome exato sem scope já estava em uso ou bloqueado pela regra de similaridade de nomes do npm, o pacote usa um nome sem scope próximo: **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**. Os nomes dos produtos permanecem Check/Root/Trace/Context/Cost/Backup/Notify.

## Instalação

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## Estrutura do repositório

```
packages/    um pacote npm por primitiva
examples/    demos executáveis sem dependências
docs/        notas de design e o contrato de implementação
scripts/     auxiliares de scaffolding, testes e publicação
```

## Status

Vinte e três pacotes entregam um MVP 0.1.x–0.4.x: serviços, ferramentas de agente, testes e um manifesto de pacote (bibliotecas/CLI quando aplicável). 0.2.0 adicionou adaptadores reais; 0.3.0 adiciona o kernel + fluxo de solicitação de permissão + ações de sistema de arquivos do Act + supervisão humana: runner headless do Check, captura de área de transferência do Snip, fontes agent/fs/webhook do Trigger, provedores locator/memento do Seek, janelas macOS/Windows do Stage, adaptador memento do Trace, canais webhook/ntfy/console do Ring e o shell React. 0.4.0 adiciona grants de uso único ou com cota de usos (Allow 0.4), a ponte de ferramentas legadas do kernel, aprovação de escrita MCP, execuções mais seguras do Check e o `dsh-os-kit` 0.4 de quatro módulos. `node scripts/test-all.mjs` executa 21 suítes; `npm run verify` executa a verificação completa de lançamento de quatro portas. Veja as [notas da versão 0.4](docs/community/release-notes-0.4.md) para saber o que é instalável e o que ainda é uma limitação conhecida.

## Desenvolvimento

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI e publicação

O CI (`.github/workflows/ci.yml`) roda em uma matriz Node 22 + 24 com cache do npm habilitado e executa quatro portas em ordem:

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` executa `npm pack --dry-run --json` para cada `packages/*` e falha se o tarball não contiver `package.json`, `index.js`, `cordis.patch.yml`, `README.md` ou `LICENSE`.
- `check-versions` falha em caso de `version` inválida, intervalo `engines.dsh` sem limite superior, `publishConfig.registry` diferente do npmjs ou `dependencies` não vazio.

A mesma sequência, incluindo os testes dos pacotes, roda localmente como `npm run verify`.

As versões **nunca são publicadas automaticamente**. `.github/workflows/release.yml` é apenas `workflow_dispatch`: recebe uma entrada `package` separada por vírgulas (nomes de diretório como `act,allow` ou nomes npm como `dsh-act`), executa as mesmas portas no Node 24 e então gera com `npm pack` apenas os pacotes selecionados e envia os tarballs como artefato de build. A publicação é uma etapa manual do mantenedor: exige o segredo de repositório `NPM_TOKEN` (um token granular do npm autorizado a publicar `dsh-*`), um ambiente protegido por aprovação e um `npm publish` explícito dos tarballs revisados. O workflow nunca executa `npm publish`.

## Comunidade / Validação

- **Pacote de submissão (preparado, não enviado):** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — exatamente uma entrada (`dsh-allow`); [prontidão para dsh-market](docs/community/dsh-market.md) — aguarda o merge no awesome. [launch.md](docs/community/launch.md) é mantido como notas históricas.
- **Notas da versão 0.4:** [中文 / English](docs/community/release-notes-0.4.md).
- **Validação:** [STATUS](docs/validation/STATUS.md) — **0/10 chamadas com parceiros de design, 0/3 instalações externas ativas, 0/1 POC do Check** em 2026-11-21; o smoke do mantenedor está separado em [SMOKE.md](docs/validation/SMOKE.md). Sem dados inventados.
- **Vitrine oficial no Discussions:** **não publicada** — ação interrompida pelo usuário. O único caminho ativo é awesome → dsh-market.
- **RFCs upstream (sugestões, não requisitos):** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md).
- **Telemetria:** [docs/telemetry.md](docs/telemetry.md) — desativada por padrão; o runtime padrão não inclui código de telemetria nem de rede.
- **Contribuição:** [CONTRIBUTING.md](CONTRIBUTING.md), [modelos de issue](.github/ISSUE_TEMPLATE/) e o [modelo de pull request](.github/PULL_REQUEST_TEMPLATE.md).
- **Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários.

## Licença

MIT.
