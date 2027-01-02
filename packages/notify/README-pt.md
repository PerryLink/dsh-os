# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro de canais e livro-razão local de entregas para notificações no DeepSeek Harness (versão atual do repositório: `0.1.2`; versão registrada no npm: `0.1.1`; versões não publicadas não são a mais recente no npm).

**Apenas roteamento e registro local: nenhum canal real está implementado e nada sai do processo.** `ctx.notify` mantém canais registrados, roteia `send()` e grava cada tentativa. Como `dsh-notify` no npm pertence a outro projeto, este módulo é publicado como `dsh-buzz` sob o nome de produto **Notify**.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente de código aberto.

## Instalação

```sh
dsh plugin --profile web add dsh-buzz
```

Zero dependências de runtime, ESM puro, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // O transporte pertence a adaptadores externos; nenhum canal real é incluído
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // mais recentes primeiro
ctx.notify.clear()
```

| Método | Finalidade |
| --- | --- |
| `registerChannel({ name, send })` | Registra um adaptador e retorna `{ name }`; nomes duplicados lançam `E_CONFLICT`. |
| `channels()` | Nomes de canais registrados na ordem de registro. |
| `send({ channel, title, body?, priority?, dedupeKey? })` | Roteia a notificação e retorna `{ delivery, deduped }`; `priority` aceita `low`/`normal`/`high`/`urgent` (padrão `normal`); canal desconhecido rejeita com `E_UNAVAILABLE` sem gravar. |
| `history(limit = 50)` | Registros de entrega mais recentes primeiro (1–1000). |
| `clear()` | Limpa o registro e a memória de deduplicação retornando `{ cleared }`; canais registrados permanecem. |

Cada registro é `{ id, channel, ok, error, at }`, congelado e devolvido por cópia. **Falhas no adaptador são registradas sem lançar exceção**; apenas erros de roteamento/entrada rejeitam.

## Deduplicação e configuração

- **Idempotência global `dedupeKey`**: na janela padrão de 5 minutos, uma chave é entregue apenas uma vez entre canais; repetições retornam o `delivery` original com `deduped: true` sem chamar o adaptador. Tentativas com falha também consomem a chave; `clear()` limpa o estado (local ao processo).
- **Configuração do plugin**: `dedupeWindowMs` (ms positivos) e `now` (relógio para testes).

## Ferramentas de agente

| Ferramenta | Argumentos | Retorno |
| --- | --- | --- |
| `notify_send` | `channel`, `title`, opcional `body`, `priority`, `dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | nenhum | `{ channels }` |
| `notify_history` | opcional `limit` | `{ history }` |

## Erros

| Código | Significado |
| --- | --- |
| `E_UNAVAILABLE` | O canal solicitado não está registrado |
| `E_CONFLICT` | Nome de canal já registrado |
| `E_INVALID_ARGUMENT` | Configuração, canal, título, corpo, prioridade, chave ou limite inválidos |

## Escopo

- Roteador e registro local puros: sem rede, persistência, telemetria ou adaptadores reais embutidos. O registro prova o que foi tentado localmente, não o recebimento remoto.

## Testes e licença

```sh
cd packages/notify
node --test
```

Licença: MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x e contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
