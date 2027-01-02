# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Protocolo de provedores de contexto somente leitura para DeepSeek Harness (versão atual do repositório: `0.1.1`; versão registrada publicada: `0.1.0` — versões não publicadas não são declaradas como mais recentes no npm).

`dsh-scene` (nome do produto **Context**) fornece o registro `ctx.context` e o contrato de snapshots paralelos: cada provedor retorna qualquer subconjunto de `app`, `window`, `selection`, `clipboard` e `files`, e `snapshot()` combina os resultados por nome isolando falhas individuais. **Context não lê a área de transferência do SO** (o histórico pertence ao `dsh-snip`) nem lê janelas ou seleções reais.

> `dsh-context` no npm pertence a outro projeto; este módulo é publicado como `dsh-scene`.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas comerciais de seus respectivos proprietários. Este é um pacote independente de código aberto da comunidade.

## Instalação

```sh
dsh plugin --profile web add dsh-scene
```

Montado via `cordis.patch.yml` fornecendo `ctx.context`. Requer Node.js 22.19+ (ou 24.9+), zero dependências e sem build.

## Serviço e snapshot

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- Executa `get()` em paralelo para todos os provedores selecionados, mescla por nome e clona profundamente os payloads.
- A falha de um provedor não derruba o snapshot; os erros ficam em `errors` como `{ provider, code, message }` (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- Nomes duplicados lançam `E_CONFLICT`; nomes não registrados lançam `E_NOT_FOUND`.

## Protocolo de provedores (Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` e `get` são obrigatórios; `get()` retorna qualquer subconjunto dos cinco campos. Context não declara capacidades de SO nem acessa o sistema operacional.

## Ferramentas do agente

| Ferramenta | Argumentos | Resultado |
| --- | --- | --- |
| `context_snapshot` | `providers` (array opcional) | Objeto `dsh.context.snapshot/v1` |
| `context_providers` | nenhum | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | nenhum | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` registra de forma idempotente um provedor sintético `demo` sem acesso ao SO.

## Escopo

- **Incluído**: registro/remoção de provedores, snapshots paralelos, isolamento de falhas, validação de campos e as três ferramentas do agente.
- **Não incluído**: detecção real de app ativo, enumeração de janelas, leitura de seleção de texto, acesso à área de transferência do SO ou E/S de rede.

## Testes

```sh
cd packages/context
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
