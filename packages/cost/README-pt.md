# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Adaptador de custos opcional para DeepSeek Harness: passthrough de medidor, livro local de orçamentos em USD e portão pré-voo (versão atual do repositório: `0.1.1`; versão registrada publicada: `0.1.0` — versões não publicadas não são declaradas como mais recentes no npm).

**Este módulo é um adaptador, não um medidor.** Use com `dsh-cost-meter` para resumos de gastos; `dsh-price` (nome do produto **Cost**) cuida apenas de orçamentos locais em USD e do portão pré-voo — **nunca conta tokens, calcula preços, guarda histórico de gastos ou faz requisições de rede**.

> `dsh-cost` no npm pertence a outro projeto; este módulo é publicado como `dsh-price`.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas comerciais de seus respectivos proprietários. Este é um pacote independente de código aberto da comunidade.

## Instalação

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

Zero dependências em tempo de execução, sem build, Node.js 22.19+ (ou 24.9+).

## O que é / não é

| Capacidade | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| Contagem de tokens, preços e livro de gastos | sim | **não** |
| Leitura de medidor instalado | — | sim (`ctx.costMeter` / `ctx.cost`) |
| Livro local de orçamentos em USD | opcional embutido | **sim** (`ctx.cost`) |
| Portão pré-voo de orçamento (`E_LIMIT`) | — | **sim** |
| Rede / telemetria | política própria | **nenhuma** |

Sem medidor, `summary()` reporta indisponibilidade enquanto o livro de orçamentos e o portão continuam funcionando.

## Serviço de host `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// Acima do limite retorna { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` consulta primeiro `ctx.costMeter` (pulando a si mesmo) e projeta `today`, `month`, `total` e `budgetUsed` de `getState()`; nunca lança exceção e retorna `{ available: false, reason }`.
- Orçamentos são indexados por `(scope, period)` (`scope`: exato ou `global`/`*`; `period`: `session`/`day`/`month`/`total`). `check()` avalia estritamente todos os orçamentos aplicáveis retornando `E_LIMIT` quando excedido; entradas inválidas lançam `E_INVALID_ARGUMENT`.
- Em memória por padrão; passe `{ stateFile }` para persistência JSON atômica (versão `1`). Estado corrompido falha fechado com `E_STATE` na montagem.

## Ferramentas do agente

- `cost_summary` — sem argumentos; retorna `summary()`.
- `cost_budget_set` — `limitUsd` obrigatório; `scope`, `period` opcionais.
- `cost_budget_check` — `estimatedUsd` obrigatório; `scope`, `spentUsd`, `period` opcionais; acima do limite retorna `{ allowed: false, code: 'E_LIMIT' }`.

## Testes

```sh
cd packages/cost
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
