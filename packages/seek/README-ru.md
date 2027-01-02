# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Кросс-источниковый поиск доказательств и проверяемое разрешение ссылок `dsh://` для DeepSeek Harness (текущая версия репозитория: `0.5.2`; зарегистрированная версия npm: `0.5.1`; неопубликованные версии репозитория не являются последним релизом npm).

**Seek агрегирует доказательства из нескольких источников через `ctx.evidence` и четыре инструмента `seek_*`, выдавая проверяемые ссылки `dsh://<source>/<id>` в конверте `os.result/v1`.** Каждое объединённое совпадение помечается `tainted: true` и `taintSource`, частичные результаты сохраняются при сбоях через `Promise.allSettled`, а опциональные встроенные провайдеры определяются автоматически.

**Не аффилирован с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимый пакет сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM, без runtime-зависимостей, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- Возвращает стандартный конверт `os.result/v1` (`limit` по умолчанию `10`, макс. `50`, с `offset` и `timeoutMs` по умолчанию `10000`).
- Выполняет провайдеры параллельно через `Promise.allSettled`, сохраняя частичные результаты при ошибках или таймаутах и фиксируя сбои в `errors`.
- Каждое объединённое совпадение помечается `tainted: true` и `taintSource`; ссылки имеют формат `dsh://<source>/<id>` (макс. 512 символов).

## Встроенные провайдеры первой стороны

Вызов `seek_register_defaults` (или автообнаружение) опционально подключает три провайдера первой стороны:

- **`locator`**: использует `locator_find` (режим содержимого) и `locator_resolve` (режим метаданных); применяет fail-closed `pathPrefix=<cwd>` и возвращает `E_UNAUTHORIZED` при отсутствии `cwd`.
- **`memento`**: запрашивает `ctx.memory.query` строго с `scope: "user-global"` и `agentKey`, никогда не обращаясь к области workspace.
- **`trace`**: подключает `ctx.trace.search`/`list` только по активному реестру, возвращая `resolvable: true` и `tainted: true`.

## Инструменты агента

| Инструмент | Назначение |
| --- | --- |
| `seek_search` | Поиск по зарегистрированным провайдерам с возвратом страницы `os.result/v1` |
| `seek_resolve` | Разрешение одной ссылки `dsh://<source>/<id>` в полное содержимое |
| `seek_providers` | Список зарегистрированных провайдеров и их возможностей |
| `seek_register_defaults` | Автообнаружение и регистрация доступных встроенных провайдеров (`locator` / `memento` / `trace`) |

## Безопасность и ограничения

- Все объединённые совпадения помечаются как недоверенные (`tainted: true`, `taintSource`) для явной изоляции в последующих политиках.
- `locator` применяет fail-closed границу рабочего каталога; `memento` не пересекает границу памяти workspace.
- `timeoutMs` ограничивает время каждого поиска и разрешения, не позволяя медленным провайдерам блокировать цепочку.

## Тесты и лицензия

```sh
cd packages/seek
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
