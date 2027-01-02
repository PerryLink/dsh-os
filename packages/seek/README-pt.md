# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Busca de evidências entre fontes e resolução verificável de referências `dsh://` para o DeepSeek Harness (versão atual no repositório: `0.5.1`; versão registrada no npm: `0.5.0`; versões não publicadas do repositório não são a última do npm).

**Seek agrega evidências de múltiplas fontes via `ctx.evidence` e quatro ferramentas `seek_*`, emitindo referências verificáveis `dsh://<source>/<id>` em um envelope `os.result/v1`.** Cada item mesclado recebe `tainted: true` e `taintSource`, resultados parciais sobrevivem a falhas via `Promise.allSettled` e provedores nativos opcionais podem ser autodetectados.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- Retorna um envelope padrão `os.result/v1` (`limit` padrão `10`, máx. `50`, com `offset` e `timeoutMs` padrão `10000`).
- Executa provedores em paralelo via `Promise.allSettled` para preservar resultados parciais quando um provedor falha ou expira, registrando falhas em `errors`.
- Cada item mesclado é marcado com `tainted: true` e `taintSource`; referências seguem `dsh://<source>/<id>` (máx. 512 caracteres).

## Provedores nativos integrados

Chamar `seek_register_defaults` (ou autodetecção) conecta opcionalmente três provedores nativos:

- **`locator`**: usa `locator_find` (modo conteúdo) e `locator_resolve` (modo metadados); impõe `pathPrefix=<cwd>` fail-closed e retorna `E_UNAUTHORIZED` se `cwd` estiver ausente.
- **`memento`**: consulta `ctx.memory.query` estritamente com `scope: "user-global"` e `agentKey`, nunca acessando o escopo workspace.
- **`trace`**: integra `ctx.trace.search`/`list` apenas no registro ativo, emitindo `resolvable: true` e `tainted: true`.

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `seek_search` | Pesquisar provedores registrados e retornar uma página `os.result/v1` |
| `seek_resolve` | Resolver uma referência `dsh://<source>/<id>` para seu conteúdo completo |
| `seek_providers` | Listar provedores registrados e suas capacidades |
| `seek_register_defaults` | Autodetectar e registrar provedores nativos disponíveis (`locator` / `memento` / `trace`) |

## Segurança e limitações

- Todos os resultados mesclados são marcados como não confiáveis (`tainted: true`, `taintSource`) para isolamento explícito em políticas downstream.
- `locator` impõe prefixo de diretório de trabalho fail-closed; `memento` nunca cruza para memória de workspace.
- `timeoutMs` limita cada busca ou resolução para evitar travamentos por provedores lentos.

## Testes e licença

```sh
cd packages/seek
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
