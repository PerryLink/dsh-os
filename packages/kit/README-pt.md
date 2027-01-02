# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Uma única instalação para os seis módulos centrais do `dsh-os`: Act, Allow, Snip, Check, Kernel e Shell (versão atual do repositório: `0.10.2`; versão registrada no npm: `0.10.1`; versões não publicadas não são a mais recente no npm).

`dsh-os-kit` é um meta-pacote Cordis somente de dependências, sem código de negócio, serviços ou ferramentas de agente. Seu `index.js` é apenas uma entrada vazia e todo o comportamento vem dos seis módulos abaixo:

| Módulo | Pacote | Serviço de host |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente de código aberto.

## Instalar todos os seis de uma vez

```sh
dsh plugin --profile web add dsh-os-kit
```

O kit instala todos os seis módulos e os monta via um único `insert` em `cordis.patch.yml`. Não envia `config`, preservando os padrões de cada módulo.

## Instalar individualmente

Cada módulo também é publicado separadamente caso você precise apenas de um subconjunto:

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## Remover o kit

```sh
dsh plugin --profile web remove dsh-os-kit
```

Remover o kit não afeta módulos instalados diretamente no perfil; módulos instalados apenas como dependências do kit podem ser podados com ele.

## Exceção de dependências

O contrato de módulos `dsh-os` proíbe dependências de runtime; **o Kit é a exceção documentada** (`"kit": true` no manifesto). Não possui lógica de execução e declara as seis faixas semver compatíveis: `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0` e `dsh-os-shell ^0.4.0`.

## Requisitos

Node.js 22.19+ (ou 24.9+) e DSH `>=0.2.1-rc.2 <0.5.0-0`.

## Licença

MIT.

## Compatibilidade com DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida Cordis 4.x e contrato de plugins, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
