# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Governança auditável de memória de longo prazo em memória (`dsh-memory-protocol/v1`, `trace/1`) com procedência, proteção de conflitos por confiança, redação de segredos e verificação de referências `dsh://` para o DeepSeek Harness (versão atual no repositório: `0.3.1`; versão registrada no npm: `0.3.0`; versões não publicadas do repositório não são a última do npm).

**Trace adiciona proteções de governança à memória de longo prazo via `ctx.trace` e sete ferramentas `trace_*`: procedência, expiração `ttlMs`, proteção contra sobrescritas de menor confiança, marcadores sem texto ao esquecer e integração opcional com `dsh-memento` e `dsh-seek`.**

**Sem afiliação com a DeepSeek.** DeepSeek e DeepSeek Harness são marcas registradas de seus respectivos proprietários. Este é um pacote comunitário independente.

## Instalação

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, zero dependências de execução, Node.js 22.19+ (ou 24.9+).

## Serviço de host `ctx.trace` e regras de governança

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **Procedência e expiração**: implementa `dsh-memory-protocol/v1` (`trace/1`) com procedência de origem e expiração `ttlMs`.
- **Proteção de conflitos e redação**: sobrescritas de menor confiança falham com `trace_confidence_too_low` (exigindo `force: true`); `sensitivity: 'secret'` redige valores para `[redacted]`; `forget` deixa marcadores sem texto; exportações seguem `trace-export-v1`.

## Ponte Memento e verificação de referências `dsh://`

- **Ponte `dsh-memento` somente leitura**: oferece `importFromMemento`, `exportToMemento` e `registerAdapter()` opcional.
- **Verificação de referências de evidência**: quando `dsh-seek` está montado, valida referências `dsh://` via `ctx.evidence.resolve`, controlado por `verifyRefs`, `refVerifyMode` e `verifyTimeoutMs` (padrão `10000`).

## Ferramentas do agente

| Ferramenta | Finalidade |
| --- | --- |
| `trace_remember` | Armazenar ou atualizar memória com procedência, confiança e sensibilidade |
| `trace_search` | Pesquisar entradas ativas de memória |
| `trace_forget` | Esquecer uma entrada mantendo um marcador sem texto |
| `trace_list` | Listar entradas atuais e estado de governança |
| `trace_import_memento` | Importar registros do `dsh-memento` |
| `trace_export_memento` | Exportar memória governada em formato `trace-export-v1` / Memento |
| `trace_adapter_status` | Inspecionar status do adaptador Memento e da verificação de referências |

## Segurança e limitações

- Registro apenas em memória; entradas `sensitivity: 'secret'` são redigidas para `[redacted]` em leitura e exportação.
- `forget` remove completamente o texto e mantém um marcador irreversível para impedir que registros esquecidos reapareçam.

## Testes e licença

```sh
cd packages/trace
node --test
```

Licença: MIT.

## Compatibilidade DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida e contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
