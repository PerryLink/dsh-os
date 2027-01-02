# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Protocolo de topologia de telas, janelas e espaços com layouts relativos por zonas, intenção reversível e adaptadores nativos opcionais para o DeepSeek Harness (versão atual no repositório: `0.2.1`; versão registrada no npm: `0.2.0`; versões não publicadas do repositório não são a última do npm).

**Stage gerencia topologia de telas e janelas via `ctx.stage` e oito ferramentas `stage_*`, com zonas relativas `0..1` sobre `workArea`, intenções reversíveis validadas por `topologyHash` e adaptadores nativos experimentais opcionais (`mock` por padrão).**

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.stage` e layouts por zonas

```js
apply(ctx, { adapter: 'mock' }) // ou 'macos' / 'windows'
const stage = ctx.get('stage')
```

- Define layouts relativos `0..1` sobre a `workArea` de cada tela, mantendo planos independentes de resolução.
- Registra cada aplicação de layout como intenção reversível verificada com `topologyHash`, retornando `stale_topology` se o estado mudar.

## Adaptadores nativos experimentais opcionais

- **`mock`** (padrão): adaptador determinístico em memória para planejamento e testes.
- **`macos`**: adaptador JXA/AX que exige permissões de Acessibilidade e Automação (não exige Gravação de Tela).
- **`windows`**: adaptador PowerShell `Add-Type` P/Invoke com DPI PMv2 e borda visível DWM.
- **Linux / Wayland**: não suportado no momento.

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `stage_topology` | Ler a topologia planejada atual de telas e janelas |
| `stage_layout_set` | Definir ou atualizar um layout nomeado de zonas relativas |
| `stage_layout_apply` | Aplicar layout validado por `topologyHash` e registrar intenção reversível |
| `stage_layout_list` | Listar layouts salvos |
| `stage_undo` | Desfazer a alteração de layout mais recente |
| `stage_live_topology` | Observar a topologia real de janelas pelo adaptador nativo |
| `stage_live_move` | Mover um ID de janela explicitamente observado |
| `stage_live_resize` | Redimensionar um ID de janela explicitamente observado |

## Segurança e limitações

- Aceita apenas IDs de janela explicitamente observados (rejeita `all`, `*` e IDs não observados) e nunca lê títulos de janelas.
- Adaptadores nativos executam scripts fixos com `shell: false`, impõem leitura antes da escrita (`expect`) e limite de 5 s no macOS / 8 s no Windows.

## Testes e licença

```sh
cd packages/stage
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
