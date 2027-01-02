# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro local-first e pesquisável da área de transferência com identificadores `clipboard://<id>`, redação de segredos e captura opcional do SO para o DeepSeek Harness (versão atual no repositório: `0.4.1`; versão registrada no npm: `0.4.0`; versões não publicadas do repositório não são a última do npm).

**Snip mantém um histórico local pesquisável da área de transferência via `ctx.snip` e nove ferramentas `snip_*`, com captura do SO desativada por padrão, redação de segredos (`[redacted:<reason>]`) e marcação obrigatória `tainted: true` e `taintSource: "clipboard"`.**

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.snip` e configuração

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- A busca retorna um envelope padrão `os.result/v1` com identificadores `clipboard://<id>`.
- Por padrão mantém entradas por `ttlMs` (24 h), até `maxEntries` (200) e `maxBytes` (64 KiB); `stateFile` grava JSON simples atomicamente com permissão `0600`.

## Captura opcional do SO e tokens de contaminação

- **Captura da área de transferência do SO**: `capture.enabled` é `false` por padrão; quando ativada, usa Windows WinRT/`Get-Clipboard`, macOS `pbpaste` ou Linux `wl-paste`/`xclip`.
- **Isolamento de contaminação**: toda entrada recebe `tainted: true` e `taintSource: "clipboard"`. `snip_get` emite um `taintToken` de 256 bits local ao processo (válido por `taintTtlMs`, padrão 15 min, limite `taintMaxTokens`, nunca salvo em `stateFile`) verificado via `verifyTaintToken`.

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `snip_add` | Adicionar manualmente uma entrada à área de transferência |
| `snip_capture` | Capturar uma vez da área de transferência do SO (requer captura ativa) |
| `snip_watch_start` | Iniciar o monitoramento periódico da área de transferência do SO |
| `snip_watch_stop` | Parar o monitoramento |
| `snip_search` | Pesquisar o histórico em um envelope `os.result/v1` |
| `snip_get` | Ler conteúdo completo por identificador e emitir `taintToken` local ao processo |
| `snip_list` | Listar resumos de entradas recentes |
| `snip_forget` | Remover uma entrada |
| `snip_clear` | Limpar o registro da área de transferência |

## Segurança e limitações

- `excludeSecrets: true` substitui textos semelhantes a segredos por `[redacted:<reason>]` em melhor esforço e não substitui um cofre de credenciais.
- Valores `taintToken` vivem apenas em memória durante `taintTtlMs` e expiram ao reiniciar; quando `stateFile` é definido, o arquivo é salvo em JSON simples com modo `0600`.

## Testes e licença

```sh
cd packages/snip
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
