# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro tipado de ações e barramento de ações para agentes no DeepSeek Harness (versão atual do repositório: `0.7.2`; versão registrada publicada: `0.7.1` — versões não publicadas no repositório não são declaradas como mais recentes no npm).

Act é um **barramento de ações**, não um executor de tarefas de repositório: plugins registram `ActionDescriptor` tipados uma única vez e humanos, agentes e front-ends invocam as mesmas ações por meio de um único registro com validação de Grants, pré-visualização (preview) e desfazer (undo). Mantém compatibilidade com `echo` / `now` / `list`, adiciona `fs.read` / `fs.write` / `fs.list` / `fs.undo`, dupla concessão para escritas contaminadas e envelopes `os.result/v1`.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas comerciais de seus respectivos proprietários. Este é um pacote independente de código aberto da comunidade.

## Instalação

```sh
dsh plugin --profile web add dsh-act
```

ESM puro, Node.js 22+, zero dependências em tempo de execução e sem etapa de build.

## Configuração

Passe um objeto de configuração opcional ao montar o plugin:

```js
apply(ctx, {
  workdir: '/home/me/project', // raiz absoluta permitida, padrão process.cwd()
  maxReadBytes: 256 * 1024,    // padrão 256 KiB
  maxWriteBytes: 1024 * 1024,  // padrão 1 MiB
})
```

`workdir` é canonizado com `realpath` na montagem e deve ser um diretório existente. Todas as ações de sistema de arquivos ficam restritas a essa árvore.

## Ações integradas

| id | risco | argumentos | resultado |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` limita a saída a `maxReadBytes` (256 KiB padrão); `maxBytes` por chamada só pode reduzir o limite.
- `fs.write` grava um arquivo temporário irmão e renomeia atomicamente; acima de `maxWriteBytes` retorna `E_TOO_LARGE`, e chamadas contaminadas também exigem o Grant `:tainted`.
- `fs.list` retorna caminhos absolutos (`limit` padrão 200, máximo 1000); `recursive: true` não segue symlinks.
- `act_list` expõe o `risk` de cada ação para saber quais exigem Grant.

## Segurança de caminhos

Todo argumento `path` deve atender a todos os critérios:

1. Ser caminho absoluto (caminhos relativos falham com `E_PATH`).
2. Não conter byte NUL nem segmento `..`.
3. Canonizar via `realpath` dentro de `workdir`.
4. Rejeitar symlinks que escapem de `workdir` com `E_PATH_OUTSIDE`.

Isto é contenção de caminhos, não um sandbox do sistema operacional.

## Grants

Ações `read` executam diretamente. Ações `write` e `danger` consultam primeiro o serviço opcional `Allow`:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

Se `Allow` estiver ausente, lançar erro, negar ou não houver `subject`, `invoke()` falha fechado retornando `grant_required` sem executar a ação.

## Escritas contaminadas (Tainted writes)

Quando `meta.tainted === true` ou há `meta.taintToken` não vazio, `invoke()` realiza duas verificações em ordem:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

Faltando qualquer um dos Grants, retorna `grant_required` com a `capability` ausente. `preview: true` roda antes dos Grants e nunca toca o disco.

## Pré-visualização (Preview)

Escritas podem ser pré-visualizadas sem pedir Grant nem tocar o disco:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

Valida caminho, texto e limites, retorna diff por linha e não grava nem renomeia arquivos.

## Desfazer (Undo)

Um `fs.write` bem-sucedido retorna um `undoToken` de uso único:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- Arquivos existentes são restaurados atomicamente; arquivos novos são removidos.
- Token UUID aleatório válido por 5 minutos apenas em memória (máx. 16 entradas / 1 MiB por entrada).
- Alterações externas resultam em `E_UNDO_STALE`.

## API de serviço

O plugin expõe `ctx.act`:

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

Códigos de erro principais: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## Ferramentas do agente

- `act_list` — somente leitura; `query` opcional, retorna envelope `os.result/v1` e array `actions`.
- `act_invoke` — `id` obrigatório; `args`, `preview`, `tainted`, `taintToken` opcionais.

## Testes

```sh
cd packages/act
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
