# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Gobernanza auditable de memoria a largo plazo en memoria (`dsh-memory-protocol/v1`, `trace/1`) con procedencia, protección de conflictos por confianza, redacción de secretos y verificación de referencias `dsh://` para DeepSeek Harness (versión actual del repositorio: `0.3.1`; versión registrada en npm: `0.3.0`; las versiones no publicadas del repositorio no son la última en npm).

**Trace añade controles de gobernanza a la memoria a largo plazo mediante `ctx.trace` y siete herramientas `trace_*`: procedencia, caducidad `ttlMs`, protección contra sobrescrituras de menor confianza, lápidas sin texto al olvidar e integración opcional con `dsh-memento` y `dsh-seek`.**

**No afiliado con DeepSeek.** DeepSeek y DeepSeek Harness son marcas registradas de sus respectivos propietarios. Este es un paquete comunitario independiente.

## Instalación

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, cero dependencias en tiempo de ejecución, Node.js 22.19+ (o 24.9+).

## Servicio del host `ctx.trace` y reglas de gobernanza

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **Procedencia y caducidad**: implementa `dsh-memory-protocol/v1` (`trace/1`) con procedencia de origen y expiración `ttlMs`.
- **Protección de conflictos y redacción**: las sobrescrituras con menor confianza fallan con `trace_confidence_too_low` (requieren `force: true`); `sensitivity: 'secret'` redacta valores como `[redacted]`; `forget` deja lápidas sin texto; las exportaciones siguen `trace-export-v1`.

## Puente Memento y verificación de referencias `dsh://`

- **Puente `dsh-memento` de solo lectura**: ofrece `importFromMemento`, `exportToMemento` y `registerAdapter()` opcional.
- **Verificación de referencias de evidencia**: cuando `dsh-seek` está montado, verifica referencias `dsh://` mediante `ctx.evidence.resolve`, controlado por `verifyRefs`, `refVerifyMode` y `verifyTimeoutMs` (por defecto `10000`).

## Herramientas del agente

| Herramienta | Propósito |
| --- | --- |
| `trace_remember` | Guardar o actualizar una memoria con procedencia, confianza y sensibilidad |
| `trace_search` | Buscar entradas activas de memoria |
| `trace_forget` | Olvidar una entrada dejando una lápida sin texto |
| `trace_list` | Listar entradas actuales y su estado de gobernanza |
| `trace_import_memento` | Importar registros desde `dsh-memento` |
| `trace_export_memento` | Exportar memoria gobernada en formato `trace-export-v1` / Memento |
| `trace_adapter_status` | Consultar el estado del adaptador Memento y la verificación de referencias |

## Seguridad y limitaciones

- Registro estrictamente en memoria; las entradas `sensitivity: 'secret'` se redactan como `[redacted]` en lectura y exportación.
- `forget` elimina por completo el texto y conserva una lápida irreversible para evitar que los datos olvidados reaparezcan.

## Pruebas y licencia

```sh
cd packages/trace
node --test
```

Licencia: MIT.

## Compatibilidad con DSH

- Adaptado para **DeepSeek Harness `0.4.0-rc.1`** (ciclo de vida y contrato de plugins Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
