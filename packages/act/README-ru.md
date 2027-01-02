# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Типизированный реестр действий и шина действий для агентов DeepSeek Harness (текущая версия репозитория: `0.7.1`; опубликованная версия в реестре: `0.7.0` — неопубликованные версии репозитория не объявляются последними в npm).

Act — это **шина действий**, а не запускатель задач репозитория: плагины один раз регистрируют типизированные `ActionDescriptor`, а люди, агенты и интерфейсы вызывают одни и те же действия через единый реестр с проверкой Grants, предпросмотром (preview) и отменой (undo). Сохраняется совместимость с `echo` / `now` / `list`, добавлены `fs.read` / `fs.write` / `fs.list` / `fs.undo`, двойной Grant для заражённых записей и конверты `os.result/v1`.

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый открытый проект сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-act
```

Чистый ESM, Node.js 22+, ноль зависимостей времени выполнения и без этапа сборки.

## Конфигурация

Передайте необязательный объект конфигурации при монтировании плагина:

```js
apply(ctx, {
  workdir: '/home/me/project', // разрешённый абсолютный корень, по умолчанию process.cwd()
  maxReadBytes: 256 * 1024,    // по умолчанию 256 KiB
  maxWriteBytes: 1024 * 1024,  // по умолчанию 1 MiB
})
```

`workdir` канонизируется через `realpath` при монтировании и должен быть существующим каталогом. Все файловые действия ограничены этим деревом.

## Встроенные действия

| id | риск | аргументы | результат |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` ограничивает вывод `maxReadBytes` (256 KiB по умолчанию); `maxBytes` в вызове может только снижать предел.
- `fs.write` пишет во временный файл рядом и атомарно переименовывает; превышение `maxWriteBytes` возвращает `E_TOO_LARGE`, а заражённый вызов также требует Grant `:tainted`.
- `fs.list` возвращает абсолютные пути (`limit` по умолчанию 200, макс. 1000); `recursive: true` не переходит по символическим ссылкам.
- `act_list` возвращает `risk` каждого действия.

## Безопасность путей

Каждый аргумент `path` обязан:

1. Быть абсолютным путём (относительные пути отклоняются с `E_PATH`).
2. Не содержать байтов NUL и сегментов `..`.
3. Канонизироваться через `realpath` внутри `workdir`.
4. Отклонять символические ссылки за пределы `workdir` с `E_PATH_OUTSIDE`.

Это ограничение путей, а не песочница ОС.

## Разрешения (Grants)

Действия `read` выполняются напрямую. Действия `write` и `danger` сначала проверяют опциональный сервис `Allow`:

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

Если `Allow` отсутствует, выбрасывает ошибку, отказывает или отсутствует `subject`, `invoke()` завершается fail-closed с `grant_required` без выполнения действия.

## Заражённые записи (Tainted writes)

Когда `meta.tainted === true` или передан непустой `meta.taintToken`, `invoke()` выполняет две проверки по порядку:

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

При отсутствии любого из Grants возвращается `grant_required` с недостающей `capability`. `preview: true` выполняется до проверок и не трогает диск.

## Предпросмотр (Preview)

Запись можно предварительно просмотреть без запроса Grant и без записи на диск:

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

Проверяет путь, текст и лимиты, возвращает построчный diff и не изменяет файлы.

## Отмена (Undo)

Успешный `fs.write` возвращает одноразовый `undoToken`:

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- Существующий файл атомарно восстанавливается; новый файл удаляется.
- Случайный UUID, срок действия 5 минут, хранится только в памяти (макс. 16 записей / 1 MiB на запись).
- При внешнем изменении возвращается `E_UNDO_STALE`.

## Сервисный API

Плагин предоставляет `ctx.act`:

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

Основные коды ошибок: `E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`.

## Инструменты агента

- `act_list` — только чтение; необязательный `query`, возвращает конверт `os.result/v1` и массив `actions`.
- `act_invoke` — обязательный `id`; необязательные `args`, `preview`, `tainted`, `taintToken`.

## Тесты

```sh
cd packages/act
node --test
```

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
