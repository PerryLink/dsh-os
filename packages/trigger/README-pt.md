# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Malha em memória de gatilhos evento-para-ação com deduplicação, DSL de condições, cooldown e fontes `agent` / `fs` / `webhook` para o DeepSeek Harness (versão atual no repositório: `0.4.1`; versão registrada no npm: `0.4.0`; versões não publicadas do repositório não são a última do npm).

**Trigger roteia eventos para ações via `ctx.triggers` e sete ferramentas `trigger_*`, oferecendo entrega at-least-once com deduplicação, `cooldownMs` por gatilho, projeções redigidas de carga limitadas a 2 KiB e propagação de contaminação das fontes.**

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.triggers` e semântica de execução

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- Apenas em memória; entrega at-least-once com deduplicação, DSL de condições e `cooldownMs` por gatilho.
- `runs()` armazena uma projeção redigida de `payload` limitada a 2 KiB junto com o `path` de exibição.

## Fontes de eventos integradas

- **`agent`**: assina `session/event`, `agent/error` e `agent/status`.
- **`fs`**: diff não recursivo de snapshots sobre `ctx.fs.watch` com `debounceMs: 300`.
- **`webhook`**: monta `POST /os-trigger/<token>` em `ctx.webServer`, apenas loopback salvo `allowNonLoopback: true`, limitado por `maxBodyBytes: 262144` e `replayWindowMs: 300000`, com HMAC opcional `x-dsh-trigger-signature-256` via `secretEnv`.

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `trigger_register` | Registrar gatilho com filtro de evento, DSL de condições e `cooldownMs` |
| `trigger_list` | Listar gatilhos registrados |
| `trigger_fire` | Disparar evento manualmente (não contaminado) |
| `trigger_runs` | Inspecionar execuções recentes e projeções redigidas de 2 KiB |
| `trigger_sources` | Listar status das fontes `agent` / `fs` / `webhook` |
| `trigger_source_start` | Iniciar uma fonte de eventos |
| `trigger_source_stop` | Parar uma fonte de eventos |

## Segurança e propagação de contaminação

- Execuções oriundas de fontes carregam `tainted: true` e `taintSource` na linha de execução e na projeção de carga; apenas `trigger_fire` manual permanece sem contaminação.
- `webhook` aceita por padrão apenas loopback e protege a entrada com verificação HMAC e janela anti-replay `replayWindowMs`.

## Testes e licença

```sh
cd packages/trigger
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
