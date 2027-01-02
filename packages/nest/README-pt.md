# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Livro-razão versionado de perfis de workspace para DeepSeek Harness: contexto, predefinições de permissão, referências de ambiente e padrões de sessão (versão atual do repositório: `0.1.2`; versão registrada no npm: `0.1.1`; versões não publicadas não são a mais recente no npm).

**Este módulo é um registro validado e versionado de perfis — não um aplicador ativo em runtime.** Armazena perfis, visualiza mudanças com `diff` e resolve herança em um passo (`global` → workspace); ainda não descobre `nest.profile.yml` nem aplica perfis a sessões ou sandboxes.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente de código aberto.

## Instalação

```sh
dsh plugin --profile web add dsh-nest
```

ESM puro, zero dependências de runtime, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// ou instanciar diretamente com persistência opcional stateFile:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // mesclagem somente leitura: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // prévia sem gravar
```

Fornece `set`, `get`, `list`, `resolve`, `diff` e `remove`. Sem `stateFile`, os dados ficam apenas em memória do processo.

## Esquema de perfis e herança

- **Validação de esquema**: suporta `path` (caminho absoluto normalizado ou `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (apenas referência, nunca segredos), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners` e `version` (inteiro ≥ 1). Entradas inválidas falham com códigos `code` estáveis.
- **Herança em um passo (`resolve`)**: `GLOBAL` (`"global"`) é a base; escalares são sobrescritos pelo workspace, `contextFiles`/`skills`/`owners` formam união sem duplicatas (global primeiro) e `defaults`/`lifecycle` são mesclados superficialmente; lança `E_NOT_FOUND` se nenhum existir.

## Versionamento, `diff` e persistência

- **Versionamento otimista**: novos perfis começam em `version: 1`; `set()` substitui todo o registro e avança em 1; versões obsoletas ou inválidas falham com `E_VERSION` sem alterar o registro.
- **`diff(path, patch)`**: valida e normaliza como `set()` sem gravar, retornando `{ path, created, hasChanges, changes, current, next }`.
- **Persistência atômica**: definir `stateFile` grava JSON simples não criptografado via arquivo temporário + `rename` com modo `0600` (diretório `0700`); snapshots corrompidos lançam `E_STATE_INVALID`.

## Ferramentas de agente

| Ferramenta | Argumentos | Resultado |
| --- | --- | --- |
| `nest_set` | `path` (obrigatório), `profile` (objeto obrigatório) | `{ profile }` |
| `nest_get` | `path` (obrigatório) | `{ profile }` (lança `E_NOT_FOUND` se ausente) |
| `nest_list` | nenhum | `{ profiles }` |
| `nest_diff` | `path` (obrigatório), `patch` | resultado de `diff()` |
| `nest_remove` | `path` (obrigatório) | `{ path, removed }` |

Todas aceitam `"global"` e operam somente no registro do Nest sem modificar arquivos, permissões ou ambiente.

## Limites

- Sem descoberta ou observação de `nest.profile.yml`; sem aplicação em sessões/sandboxes; sem chamadas a Root, Allow ou Check; sem rede, temporizadores, criptografia ou sincronização entre máquinas.

## Testes e licença

```sh
cd packages/nest
node --test
```

Licença: MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x e contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
