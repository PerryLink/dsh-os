# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Kernel enxuto de capacidades para `dsh-os`: protocolo de descritores, registro, ponte de ferramentas legadas, seis verbos `os_*`, ponte de permissões Allow, barreira de contaminação por hash de conteúdo e diário opcional de idempotência (versão atual do repositório: `0.6.2`; versão registrada no npm: `0.6.1`; versões não publicadas não são a mais recente no npm).

`dsh-os-kernel` é uma camada de roteamento e protocolo, não um sistema operacional: não armazena área de transferência, não abre janelas, não executa checagens nem grava arquivos de negócio. Cada módulo permanece independente.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente de código aberto.

## Instalação

```sh
dsh plugin --profile web add dsh-os-kernel
```

Zero dependências de runtime, ESM puro, Node.js 22.19+ (ou 24.9+).

## O que gerencia

1. **Protocolo de descritores**: `validateDescriptor()` / `normalizeDescriptor()` validam e normalizam descritores (`id`, `title`, `summary`, `whenToUse`, `whenNotToUse`, `inputSchema`, `risk`, `permissions`, `handler`, etc.).
2. **Registro e `KernelService`**: `register`, `list`, `search`, `resolve`, `invoke`, entradas preguiçosas, `E_CONFLICT` em colisões, 9 classes de erro `E_*`, além de `refreshLegacy({ scope })` e `stats()`.
3. **Seis verbos de gateway**: `os_find` (cartões de capacidade), `os_do` (execução `os.result/v1`), `os_request` (solicita `cap:<id>` ou `cap:<id>:tainted` via `ctx.allow`), `os_observe` (atualiza e faz cache único da concessão aprovada), `os_help` (etapas e riscos) e `os_status` (módulos, contagens `legacy`/`capabilities` e saúde).

## Ponte de permissões e barreira de contaminação por hash

- **Ponte Allow**: `cap:<descriptor.id>` (ex. `cap:act.fs.write`) conecta `os_request` → `os_observe` (consumo único em cache por `subject + id + impressão digital de args`, sem salvar argumentos) → `os_do`.
- **Barreira de contaminação por hash**: calcula SHA-256 do texto retornado por `snip_get`, `seek_resolve`, `trigger_runs` e resultados com `taintToken` (registro em processo limitado a 256 digests, sem texto plano em logs). Gravar um digest registrado via `act.fs.write` exige o Grant base mais `cap:act.fs.write:tainted` ou um `taintToken` válido de uso único (5 min); caso contrário `os_do` retorna `E_DENIED` (`subcode: "grant_required"`). Cobre apenas reuso exato de texto e não substitui um sandbox.

## Diário de idempotência e montagem somente gateway

- **Diário de idempotência**: `os_do` reutiliza `idempotencyKey` em memória; definir `stateFile` grava atomicamente até 500 entradas `{ argsHash, result }` com modo `0600` (sem salvar argumentos; argumentos diferentes com a mesma chave retornam `E_CONFLICT`).
- **Montagem somente gateway**: `gatewayOnly: true` em uma montagem com escopo (preset de agente ou `agent.ctx`) oculta ferramentas não-`os_*` via `ctx.tools.restrict`, mantendo a enumeração global de `legacy.<tool>` para `os_find`/`os_do` (montagem global falha fechada). Hosts antigos podem passar `legacyTools` explicitamente.

## Montagem e ponte de ferramentas legadas

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // opcional: acionado de forma preguiçosa por os_find / os_status
```

`refreshLegacy({ scope })` ignora `os_*`, adapta outras ferramentas com `fromTool()` como `legacy.<tool>` (descritores sempre têm precedência) e normaliza respostas em `os.result/v1`.

## Limites

- **Kernel enxuto**: sem módulos de negócio nem rede; a única persistência opcional é `stateFile`.
- **Módulos independentes**: o kernel nunca importa módulos e estes continuam funcionando sem ele.
- **Envelope autônomo**: zero dependências de runtime; `lib/envelope.js` espelha localmente `os.result/v1`.

## Testes

```sh
cd packages/kernel
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x e contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
