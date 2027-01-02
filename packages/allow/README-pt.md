# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Concessões de capacidade revogáveis (Grants) e centro de permissões auditável para DeepSeek Harness (versão atual do repositório: `0.4.2`; versão registrada publicada: `0.4.1` — versões não publicadas não são declaradas como mais recentes no npm).

`dsh-allow` fornece a interface de host `ctx.allow` e ferramentas de modelo (`request`/`wait`/`list`/`check`), em memória por padrão com persistência JSON atômica opcional (`fsync`). As aprovações seguem um protocolo em duas etapas: o modelo só cria uma `Request` pendente, apenas um humano decide com `approve`/`deny`, e a aprovação gera na mesma gravação atômica um `Grant` com orçamento de usos (1 por padrão, consumido atomicamente antes da execução).

> **Isto é um plano de controle, não um sandbox. A autorização fora de turno é garantida pelos Grants.** Não impede que código no mesmo processo contorne a checagem nem substitui avisos do DSH ou o sandbox do SO.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas comerciais de seus respectivos proprietários. Este é um pacote independente de código aberto da comunidade.

## Instalação

```sh
dsh plugin --profile web add dsh-allow
```

Zero dependências em tempo de execução, sem etapa de build, Node.js 22+.

## Integração de host e API de serviço

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| Método | Resultado |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | `Request` pendente (`maxUses` em `1..100`; campos privilegiados retornam `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }` vinculado a `requestHash` em uma gravação atômica; só pode restringir escopo/orçamento |
| `deny({ id, by, reason })` | `{ request }`; terminal e idempotente |
| `requests({ status?, subject? })` | `Request[]` filtradas por `status`/`subject` exatos |
| `wait(id, { timeoutMs?, subject? })` | Polling da `Request` atual (padrão 5s, máx. 25s) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | Emissão direta legada de administrador |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`; consome 1 uso ao permitir |
| `revoke(id, { subject }?)` | Revoga um `Grant` (idempotente) |
| `list(filter?)` | `Grant[]` filtrados |
| `audit(limit = 100)` / `auditStats()` | Eventos de auditoria retidos (máx. 200 checks, 2000 totais) e contadores |

Escopos aceitam `*`, curingas de prefixo (`repo:*`), correspondência exata (`repo:src`) e arrays. TTL padrão: 24 h para Grants (máx. 30 dias) e 10 min para Requests (máx. 30 min).

## Ferramentas do agente

Superfície padrão: `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (o modelo não pode emitir nem aprovar Grants). Ferramentas administrativas (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) só são registradas com `exposeAdminTools: true`.

- `allow_check` — verifica `subject`/`capability`/`scope`, consome 1 uso e retorna `remainingUses`.
- `allow_request` — cria uma `Request` pendente (`maxUses` padrão 1, máx. 100).
- `allow_wait` — consulta o estado de uma solicitação (padrão 5s, máx. 25s).
- `allow_requests` — lista apenas as solicitações pendentes do `subject` informado.

## Persistência

Em memória por padrão. Configure `config.stateFile` para persistir Grants, Requests, contadores e auditoria via arquivo temporário modo `0600` + `fsync` + `rename` atômico (esquema versão `2`, compatível com `dsh-os approvals` CLI). Estado corrompido falha fechado com `E_STATE`.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## Modelo de segurança

- **Fail closed**: estados desconhecidos, expirados, revogados, esgotados ou corrompidos nunca autorizam; falhas de gravação revertem o contador em memória.
- **Sem autoaprovação do modelo**: ferramentas padrão não podem aprovar nem emitir Grants.
- **Vínculo e consumo atômico**: `approve` verifica `requestHash` e define 1 uso por padrão contra replays.
- **Prioridade de negação e sem segredos**: não sobrescreve negações do DSH; nunca salve credenciais em `evidence`.

## Testes

```sh
cd packages/allow
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
