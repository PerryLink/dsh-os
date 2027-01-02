# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Canário de regressão de atualização para DeepSeek Harness (versão atual do repositório: `0.4.1`; versão registrada publicada: `0.4.0` — versões não publicadas não são declaradas como mais recentes no npm).

`dsh-canary` (nome do produto **Check**) é um **canário de atualização, não um verificador de versões**: compara execuções pareadas (linha de base vs. candidata) em quatro dimensões (`result`, `trajectory`, `cost` e `approvals`) e falha o CI somente em regressões reais. `check_compare` preserva `dsh.check.diff/v1` e adiciona o envelope `os.result/v1`; `dsh-check run` executa `dsh --profile headless --json` por tarefa (requer DSH checkout/CLI e chave de modelo; `check_run` exige Allow Grant, orçamento e auditoria).

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas comerciais de seus respectivos proprietários. Este é um pacote independente de código aberto da comunidade.

## Instalação

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Como plugin Cordis:

```sh
dsh plugin --profile web add dsh-canary
```

Requer Node.js 22.19+ (ou 24.9+). Zero dependências em tempo de execução.

## CLI e executor (Runner)

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

Códigos de saída: `0` para `pass`/`warning` ou sucesso total; `1` para `regression` ou falha em tarefa; `2` para erro de uso/entrada (como ausência de `--dsh-bin`).

Uso programático:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

O timeout é gerenciado pelo executor (`SIGINT` seguido de `SIGKILL` após 5 s). stdout é limitado a 2 MiB e stderr a 64 KiB.

## Padrões de segurança

- **Grant obrigatório**: `check_run` exige Allow Grant para `check:run` (ou `act:invoke:check.run`); se ausente, falha fechado com `E_DENIED`.
- **Limites de orçamento**: `maxRunsPerHour` (padrão 10) e, com `costMeter`, `maxCostUsd` (padrão 5); ao esgotar retorna `E_LIMIT`.
- **Ambiente sanitizado e binário fixado**: herda apenas `PATH`, `HOME`, `DSH_*` e `NODE_*` (`NODE_OPTIONS` e chaves de API do host são descartados); `allowedDshBins` restringe `dshBin`.
- **Auditoria**: grava metadados em `ctx.check.audit()` (últimas 200 entradas) sem nunca registrar prompts.

## Regras de comparação e relatório JSON

| Dimensão | Mudança | Veredicto |
| --- | --- | --- |
| result | Qualquer diferença profunda ou tarefa ausente | **regression** |
| trajectory | Aumento de `errors` | **regression** |
| trajectory | `steps` ou `toolCalls` sobe **> 20%** | warning |
| cost | `usd` sobe **> 25%** | warning |
| approvals | Aumento de `asked` ou `rejected` | warning |

Limites são estritos (+20% / +25% exatos não geram aviso). Avisos mantêm código `0`; regressão não flaky retorna `1`. `--json` gera `dsh.check.diff/v1`.

## Plugin Cordis e ferramentas do agente

Montado via `cordis.patch.yml` fornecendo `ctx.check` (`compare`, `run`, `audit`):

- `check_compare` — recebe `old`, `new` e `allowFlaky` opcional, retornando `dsh.check.diff/v1` e envelope `os.result/v1`.
- `check_run` — registrado apenas com `dshBin` ou `runner` injetado, sujeito a Grant, orçamento e auditoria.

## Testes

```sh
cd packages/check
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`).
