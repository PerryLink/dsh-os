# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Протокол поставщиков контекста только для чтения для DeepSeek Harness (текущая версия репозитория: `0.1.2`; опубликованная версия в реестре: `0.1.1` — неопубликованные версии не объявляются последними в npm).

`dsh-scene` (название продукта **Context**) предоставляет реестр поставщиков `ctx.context` и контракт параллельных снимков: каждый поставщик возвращает подмножество `app`, `window`, `selection`, `clipboard` и `files`, а `snapshot()` объединяет их по имени с изоляцией сбоев. **Context не читает буфер обмена ОС** (история буфера относится к `dsh-snip`) и не читает реальные окна или выделения.

> Имя `dsh-context` в npm занято другим проектом; этот модуль публикуется как `dsh-scene`.

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый открытый проект сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-scene
```

Монтируется через `cordis.patch.yml` и предоставляет `ctx.context`. Требуется Node.js 22.19+ (или 24.9+), ноль зависимостей и без сборки.

## Сервис и снимки

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- Вызывает `get()` всех выбранных поставщиков параллельно, объединяет результаты по имени и глубоко клонирует данные.
- Сбой одного поставщика не срывает снимок; ошибка записывается в `errors` как `{ provider, code, message }` (`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`).
- Дубликаты выбрасывают `E_CONFLICT`; неизвестное имя выбрасывает `E_NOT_FOUND`.

## Протокол поставщиков (Provider protocol)

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

Обязательны `name` и функция `get`; `get()` возвращает любое подмножество пяти полей. Context не запрашивает прав ОС и не обращается к ОС.

## Инструменты агента

| Инструмент | Аргументы | Результат |
| --- | --- | --- |
| `context_snapshot` | `providers` (необязательный массив) | Объект `dsh.context.snapshot/v1` |
| `context_providers` | нет | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | нет | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` идемпотентно регистрирует синтетический поставщик `demo` без доступа к ОС.

## Область действия

- **Включено**: регистрация/удаление поставщиков, параллельные снимки, изоляция сбоев, валидация полей и три инструмента агента.
- **Не включено**: определение реального активного приложения, перечисление окон, чтение выделенного текста, доступ к буферу обмена ОС или сетевой ввод-вывод.

## Тесты

```sh
cd packages/context
node --test
```

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
