# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Manifestos de snapshot de sistema de arquivos somente leitura com lista de permissões e planos de restauração para DeepSeek Harness (versão atual do repositório: `0.2.1`; versão registrada publicada: `0.2.0` — versões não publicadas não são declaradas como mais recentes no npm).

`dsh-timecapsule` (nome do produto **Backup**) é uma **ferramenta somente leitura de inventário e planejamento, não um motor de backup**: registra manifestos de metadados, compara dois manifestos e gera planos de restauração (`add`/`overwrite`/`delete`), **sem nunca copiar, mover, excluir ou gravar no destino**.

> `dsh-backup` no npm pertence a outro projeto; este módulo é publicado como `dsh-timecapsule`.

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas comerciais de seus respectivos proprietários. Este é um pacote independente de código aberto da comunidade.

## Instalação

```sh
dsh plugin --profile web add dsh-timecapsule
```

Montado via `cordis.patch.yml` fornecendo `ctx.backup`. Zero dependências em tempo de execução, Node.js 22.19+ (ou 24.9+), sem etapa de build.

## Serviço de host e configuração

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // padrão [process.cwd()]
  maxFiles: 10_000,               // limite rígido: 10,000
  maxBytes: 100 * 1024 * 1024,    // limite rígido: 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // limite rígido: 10 MiB
  excludeSensitive: true,         // exclusões sensíveis padrão
  exclude: ['**/*.tmp'],          // exclusões extras
  hash: 'sha256',                 // opcional; não lê conteúdo por padrão
})
```

`ctx.get('backup')` expõe `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore` e `forget`. O registro e a auditoria permanecem apenas na memória do processo.

## Snapshot, comparação e plano de restauração

- `snapshot({ root, include?, exclude? })` — coleta metadados em um manifesto `dsh.backup.snapshot/v1` (não segue symlinks).
- `diff(idA, idB)` — compara manifestos por caminho relativo `rel`, retornando `added`, `removed`, `changed` sem gravar nada.
- `planRestore(id, { target })` — gera `dsh.backup.plan/v1` somente leitura (`execute: false`); um `target` ausente é tratado como vazio e não é criado.
- `audit(count?)` — retorna até 200 registros de auditoria recentes sem nomes de arquivo.

## Segurança de caminhos, exclusões sensíveis e limites

- `root` e `target` devem ser caminhos absolutos sem `..` ou NUL, canonizados via `realpath` dentro de `allowedRoots`; `/` e o diretório home são sempre proibidos (`E_FORBIDDEN_ROOT`).
- Exclusões padrão: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (as ferramentas do agente não podem desativá-las).
- Limites rígidos: `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB; exceder qualquer limite falha fechado com `E_LIMIT`.

## Ferramentas do agente e códigos de erro

| Ferramenta | Argumentos | Resultado |
| --- | --- | --- |
| `backup_snapshot` | `root` (obrigatório), `include?`, `exclude?` | Manifesto de snapshot |
| `backup_diff` | `idA`, `idB` (obrigatórios) | Relatório `diff()` |
| `backup_plan_restore` | `id`, `target` (obrigatórios) | Relatório `planRestore()` |

Códigos de erro: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## Testes

```sh
cd packages/backup
node --test
```

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
