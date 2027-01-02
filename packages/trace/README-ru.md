# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Аудируемое управление долговременной памятью в оперативной памяти (`dsh-memory-protocol/v1`, `trace/1`) с происхождением, защитой конфликтов по уверенности, скрытием секретов и проверкой ссылок `dsh://` для DeepSeek Harness (текущая версия репозитория: `0.3.2`; зарегистрированная версия npm: `0.3.1`; неопубликованные версии репозитория не являются последним релизом npm).

**Trace добавляет правила управления к долговременной памяти через `ctx.trace` и семь инструментов `trace_*`: происхождение, истечение `ttlMs`, защиту от перезаписи с меньшей уверенностью, безтекстовые заглушки при удалении и опциональную интеграцию с `dsh-memento` и `dsh-seek`.**

**Не аффилирован с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимый пакет сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM, без runtime-зависимостей, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.trace` и правила управления

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **Происхождение и срок действия**: реализует `dsh-memory-protocol/v1` (`trace/1`) с происхождением источника и сроком `ttlMs`.
- **Защита конфликтов и маскирование**: перезапись с меньшей уверенностью отклоняется с `trace_confidence_too_low` (требуется `force: true`); `sensitivity: 'secret'` маскирует значения как `[redacted]`; `forget` оставляет заглушки без текста; экспорт следует `trace-export-v1`.

## Мост Memento и проверка ссылок `dsh://`

- **Мост `dsh-memento` только для чтения**: предоставляет `importFromMemento`, `exportToMemento` и опциональный `registerAdapter()`.
- **Проверка ссылок доказательств**: при подключённом `dsh-seek` проверяет ссылки `dsh://` через `ctx.evidence.resolve` с параметрами `verifyRefs`, `refVerifyMode` и `verifyTimeoutMs` (по умолчанию `10000`).

## Инструменты агента

| Инструмент | Назначение |
| --- | --- |
| `trace_remember` | Сохранить или обновить запись памяти с происхождением, уверенностью и чувствительностью |
| `trace_search` | Поиск по активным записям памяти |
| `trace_forget` | Забыть запись, оставив безтекстовую заглушку |
| `trace_list` | Показать текущие записи и статус управления |
| `trace_import_memento` | Импортировать записи из `dsh-memento` |
| `trace_export_memento` | Экспортировать управляемую память в формате `trace-export-v1` / Memento |
| `trace_adapter_status` | Проверить статус адаптера Memento и проверки ссылок |

## Безопасность и ограничения

- Реестр только в памяти; записи `sensitivity: 'secret'` маскируются как `[redacted]` при чтении и экспорте.
- `forget` полностью удаляет текст и сохраняет необратимую заглушку, чтобы забытые данные не появлялись снова.

## Тесты и лицензия

```sh
cd packages/trace
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
