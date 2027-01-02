# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Фабрика триггеров «событие -> действие» в памяти с дедупликацией, DSL условий, периодом ожидания и источниками `agent` / `fs` / `webhook` для DeepSeek Harness (текущая версия репозитория: `0.4.2`; зарегистрированная версия npm: `0.4.1`; неопубликованные версии репозитория не являются последним релизом npm).

**Trigger маршрутизирует события к действиям через `ctx.triggers` и семь инструментов `trigger_*`: доставка at-least-once с дедупликацией, `cooldownMs` на триггер, маскированная проекция нагрузки до 2 КиБ и распространение меток загрязнения от источников.**

**Не аффилирован с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимый пакет сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM, без runtime-зависимостей, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.triggers` и семантика выполнения

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- Работает только в памяти; обеспечивает доставку at-least-once с дедупликацией, DSL условий и `cooldownMs` для каждого триггера.
- `runs()` хранит маскированную проекцию `payload` не более 2 КиБ вместе с отображаемым `path`.

## Встроенные источники событий

- **`agent`**: подписка на `session/event`, `agent/error` и `agent/status`.
- **`fs`**: нерекурсивный diff снимков поверх `ctx.fs.watch` с `debounceMs: 300`.
- **`webhook`**: публикует `POST /os-trigger/<token>` в `ctx.webServer`, только loopback без `allowNonLoopback: true`, ограничения `maxBodyBytes: 262144` и `replayWindowMs: 300000`, опциональная проверка HMAC `x-dsh-trigger-signature-256` через `secretEnv`.

## Инструменты агента

| Инструмент | Назначение |
| --- | --- |
| `trigger_register` | Зарегистрировать триггер с фильтром события, DSL условий и `cooldownMs` |
| `trigger_list` | Показать список зарегистрированных триггеров |
| `trigger_fire` | Вручную отправить событие (без метки загрязнения) |
| `trigger_runs` | Просмотреть недавние запуски и маскированные проекции до 2 КиБ |
| `trigger_sources` | Показать статус источников `agent` / `fs` / `webhook` |
| `trigger_source_start` | Запустить источник событий |
| `trigger_source_stop` | Остановить источник событий |

## Безопасность и распространение загрязнения

- Запуски от источников несут `tainted: true` и `taintSource` в строке запуска и сохранённой проекции нагрузки; только ручной `trigger_fire` остаётся незагрязнённым.
- `webhook` по умолчанию принимает только loopback-запросы и защищён подписью HMAC и окном защиты от повтора `replayWindowMs`.

## Тесты и лицензия

```sh
cd packages/trigger
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
