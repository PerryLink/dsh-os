# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Diagnóstico de instalação somente leitura e assistente de primeira execução para a família de módulos `dsh-os` (versão atual do repositório: `0.1.2`; versão registrada no npm: `0.1.1`; versões não publicadas não são a mais recente no npm).

`dsh-help` fornece o serviço de host `ctx.help` e três ferramentas de agente somente leitura. Ele lê o contexto Cordis atual e retorna achados e planos ordenados de comandos — **nunca instala pacotes, inicia processos, grava arquivos ou acessa a rede**.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente de código aberto.

## Instalação

```sh
dsh plugin --profile web add dsh-help
```

Zero dependências de runtime, sem etapa de build, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // chama ctx.provide('help', service)
// ou consumir o serviço:
const help = ctx.get('help')
```

`apply(ctx)` retorna o serviço e registra as ferramentas quando `ctx.tools` está disponível; também funciona de forma independente.

| Método | Resultado |
| --- | --- |
| `doctor()` | Versões do Node e DSH (lendo `ctx.get('dshVersion')` e depois `process.env.DSH_VERSION`), status dos 11 módulos `dsh-os` e comandos sugeridos. |
| `firstRun()` | Guia rápido de cinco passos, cada um com seu comando. |
| `installPlan(modules)` | Etapas `dsh plugin --profile web add ...` ordenadas por dependência aceitando nomes de pacote, produto ou serviço. |

## Ferramentas de agente

| Ferramenta | Parâmetros | Retorno |
| --- | --- | --- |
| `help_doctor` | nenhum | Relatório de saúde, módulos ausentes e sugestões (`ok: true` apenas com Node suportado e nenhum módulo ausente). |
| `help_first_run` | nenhum | Cinco etapas de início rápido (instalar Check, gerar execução, comparar, instalar Allow/Act, inspecionar configuração). |
| `help_install_plan` | `modules: string[]` | Comandos sem duplicatas e ordenados por dependência (`executes: false`; lista vazia retorna plano vazio; nomes desconhecidos lançam `E_INVALID_ARGUMENT`). |

Todas as três ferramentas são somente leitura e retornam JSON sem perdas. `help_install_plan` coloca `Check` primeiro e `Allow` antes de `Act`.

## Limites

- **Sem instalação**: apenas imprime comandos; não cria processos e sempre retorna `executes: false`.
- **Sem rede**: não contata registros, marketplaces ou checagens de atualização.
- **Sem gravação de dados**: não altera perfis, credenciais, sessões ou arquivos; lê apenas `ctx` e `DSH_VERSION`.
- **Sem estado oculto**: cada chamada recalcula a partir do contexto atual.

## Testes

```sh
cd packages/help
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x e contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
