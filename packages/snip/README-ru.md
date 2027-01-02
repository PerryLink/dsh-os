# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Локальный реестр буфера обмена с поиском, идентификаторами `clipboard://<id>`, скрытием секретов и опциональным захватом из ОС для DeepSeek Harness (текущая версия репозитория: `0.4.2`; зарегистрированная версия npm: `0.4.1`; неопубликованные версии репозитория не являются последним релизом npm).

**Snip ведёт локальную историю буфера обмена через `ctx.snip` и девять инструментов `snip_*`: захват ОС по умолчанию отключён, секреты заменяются на `[redacted:<reason>]`, а каждая запись помечается `tainted: true` и `taintSource: "clipboard"`.**

**Не аффилирован с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимый пакет сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, без runtime-зависимостей, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.snip` и конфигурация

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- Поиск возвращает стандартный конверт `os.result/v1` с дескрипторами `clipboard://<id>`.
- По умолчанию записи хранятся `ttlMs` (24 ч), с лимитами `maxEntries` (200) и `maxBytes` (64 КиБ); `stateFile` атомарно записывает обычный JSON с правами `0600`.

## Опциональный захват ОС и токены загрязнения

- **Захват буфера обмена ОС**: `capture.enabled` по умолчанию `false`; при включении используются Windows WinRT/`Get-Clipboard`, macOS `pbpaste` или Linux `wl-paste`/`xclip`.
- **Изоляция загрязнения**: каждая запись имеет `tainted: true` и `taintSource: "clipboard"`. Вызов `snip_get` выпускает локальный для процесса 256-битный `taintToken` (действует `taintTtlMs`, по умолчанию 15 мин, лимит `taintMaxTokens`, никогда не сохраняется в `stateFile`), проверяемый через `verifyTaintToken`.

## Инструменты агента

| Инструмент | Назначение |
| --- | --- |
| `snip_add` | Вручную добавить запись буфера обмена |
| `snip_capture` | Выполнить разовый захват из буфера ОС (при включённом захвате) |
| `snip_watch_start` | Запустить периодический опрос буфера ОС |
| `snip_watch_stop` | Остановить опрос буфера |
| `snip_search` | Поиск по истории в конверте `os.result/v1` |
| `snip_get` | Прочитать полное содержимое по дескриптору и выпустить локальный `taintToken` |
| `snip_list` | Вывести сводку недавних записей |
| `snip_forget` | Удалить выбранную запись |
| `snip_clear` | Очистить реестр буфера обмена |

## Безопасность и ограничения

- `excludeSecrets: true` маскирует похожие на секреты фрагменты в `[redacted:<reason>]` в режиме best-effort и не заменяет хранилище секретов.
- Токены `taintToken` хранятся только в памяти в течение `taintTtlMs` и истекают при перезапуске; при задании `stateFile` файл сохраняется как обычный JSON с правами `0600`.

## Тесты и лицензия

```sh
cd packages/snip
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
