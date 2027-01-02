# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Registro nomeado e explicável de perfis de ambiente para o DeepSeek Harness (versão atual no repositório: `0.1.4`; versão registrada no npm: `0.1.3`; versões não publicadas do repositório não são a última do npm).

**Root é um registro e interpretador de perfis de ambiente — nunca lê nem grava `process.env`.** `ctx.env` e cinco ferramentas `root_*` registram perfis nomeados com herança, regras de bloqueio e procedência por chave, resolvendo-os em uma visão efetiva sem alterar processos, shells, proxies ou arquivos `.env`.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

Fornece `set`, `get`, `list`, `remove`, `resolve(name, { layer }?)` e `explain(name, key)`, retornando cópias profundas ou procedência estruturada.

## Esquema de perfis e resolução

- **Validação**: nomes de variáveis seguem `^[A-Z_][A-Z0-9_]*$`; `vars` verifica valores parecidos com segredos (falha com `secret_in_vars`; use `secretRefs`); `proxy` proíbe credenciais embutidas; `deny` aceita globs sem distinção de maiúsculas (`A-Z a-z 0-9 _ . * -`, máx. 128 caracteres); campos desconhecidos são rejeitados.
- **Herança e teto de visibilidade**: `resolve()` mescla ancestrais até o alvo em `vars`/`secretRefs`, `proxy` (campo a campo), `pathPrepend` (sem duplicatas mantendo ordem) e `deny` (união removida em `denied`). `{ layer }` aplica `user < workspace < agent` e falha com `layer_forbidden` acima do teto; `explain()` nunca expõe valores de chaves bloqueadas.

## Persistência

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

Ao configurar `stateFile`, cada `set`/`remove` grava `{ "version": 1, "profiles": [...] }` atomicamente com permissão `0600` (revertendo a memória em caso de falha); estado corrompido lança `state_invalid`.

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `root_set` | Criar ou substituir um perfil (sempre salvo como `trust: agent`, `scope: agent`) |
| `root_get` | Ler um perfil (lança `profile_not_found`) |
| `root_list` | Listar todos os perfis |
| `root_resolve` | Resolver um perfil no teto `agent` (sem argumento `layer`) |
| `root_explain` | Explicar origem, sobrescrita ou motivo de bloqueio de uma chave no teto `agent` |

## Segurança e limitações

- Sem injeção de ambiente, instalação de proxy ou resolução de credenciais; `root_set` não pode criar perfis acima da confiança `agent`; a detecção de segredos em `vars` é de melhor esforço e não substitui um cofre de credenciais.

## Testes e licença

```sh
cd packages/root
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
