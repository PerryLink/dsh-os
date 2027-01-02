# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> SLA de aprovações, reconhecimento, escalonamento e recibos imutáveis de auditoria para DeepSeek Harness com envio opcional por webhook/ntfy controlado por Grant do Allow (versão atual do repositório: `0.4.1`; versão registrada no npm: `0.4.0`; versões não publicadas não são a mais recente no npm).

**Ring é um registro de SLA de aprovações — não um app de notificações nem um caminho de aprovação remota.** Por padrão funciona totalmente offline: sem canais ativos, sem URL e sem soquetes, gravando recibos locais imutáveis. `ack` não aprova, `ring_notify` apenas alerta e a decisão final vem sempre da interface Web/host.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente de código aberto.

## Instalação

```sh
dsh plugin --profile web add dsh-ring
```

Zero dependências de runtime, ESM puro, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. O host emite o Grant de saída (o Ring nunca emite Grants)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Habilitação explícita de canais (sem I/O de rede ao configurar)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

Fornece `raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get` e `receipts`.

## Canais de notificação e saída controlada por Grant

- **Offline por padrão**: o registro inicia vazio; habilite explicitamente via `channels` na configuração do plugin ou `configureChannels({ webhook?, ntfy?, console? })`. `webhook` suporta HMAC `X-Ring-Signature: sha256=<hex>` e timeout de 5 s; `ntfy` usa `https://ntfy.sh` por padrão; `console` escreve apenas no stdout. Payloads omitem motivos, argumentos, caminhos, segredos e callbacks de aprovação.
- **Saída controlada por Grant**: verifica `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })` antes de enviar. `requireGrant` tem padrão `true` (`false` apenas para testes/migração). `tick()` automático usa o `subject` configurado e grava recibo `blocked` se não autorizado; `notify()`/`ring_notify` rejeitam `subject` ausente com `E_INVALID_ARGUMENT` e ausência de Grant com `E_DENIED` (`subcode: 'grant_required'`) sem gravar recibo.

## Estados de SLA e recibos imutáveis

- **Cadeia padrão**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, expirando em 60 min (`expired`). Casos com `ack` param de escalar; casos expirados só reabrem via `escalate(id, { to })` (decisões marcadas `late`); cada `tick` emite no máximo um escalonamento do maior nível vencido.
- **Recibos imutáveis**: `kind` inclui `delivery`, `blocked`, `escalation`, `ack`, `decision` e `expiry` com `dedupeKey` estável (`<caseId>:t<level>:<channel>`), congelados e retornados como cópias defensivas.

## Ferramentas de agente

| Ferramenta | Argumentos |
| --- | --- |
| `ring_raise` | `source`, opcionais `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, opcional `to` |
| `ring_list` | opcional `status` |
| `ring_receipts` | `id` |
| `ring_channels` | nenhum |
| `ring_notify` | `id`, opcional `channel` (encaminha estritamente `exec.subject`) |
| `ring_tick` | opcional `at` (epoch ms) |

Intencionalmente não existe `ring_resolve` para o modelo; apenas o humano/host registra a decisão final.

## Erros

| Código | Significado |
| --- | --- |
| `E_STATE` | Transição ilegal (ex. `ack`/`resolve` em caso fechado ou expirado) |
| `E_NOT_FOUND` | `id` de caso desconhecido |
| `E_INPUT` | Argumento, risco, status, timestamp, destino ou canal inválido |
| `E_INVALID_ARGUMENT` | `notify()`/`ring_notify` sem `subject` com `requireGrant` ativo |
| `E_DENIED` | Sem Grant ativo `ring:notify` (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | `ttlMs` inválido ou cadeia de escalonamento inválida/duplicada |
| `E_UNAVAILABLE` | Canal não configurado, falha de envio ou timeout |

## Escopo

- Sem persistência, telemetria, servidor web de entrada, aprovação remota ou rede automática; timeouts têm padrão de 5 s e falhas nunca viram decisão de aprovação.

## Testes e licença

```sh
cd packages/ring
node --test
```

Licença: MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x e contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
