# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Опциональная веб-оболочка боковой панели, реестр представлений и JSON HTTP-мост только для владельца в DeepSeek Harness (текущая версия репозитория: `0.4.2`; зарегистрированная версия npm: `0.4.1`; неопубликованные версии репозитория не являются последним релизом npm).

**OS Shell предоставляет реестр представлений `ctx.osShell`, написанный вручную React-клиент (`ui/client.js`, `dsh.client.platform: "web"`, без шага сборки) и JSON HTTP-мост только для владельца.** Боковая панель **OS** объединяет вкладки Approvals, Activity, Act, Snip и Check.

**Не аффилирован с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимый пакет сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM, без runtime-зависимостей, Node.js 22.19+ (или 24.9+); React для клиента предоставляет хост.

## Хост-сервис `ctx.osShell` и боковые представления

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

Боковая панель **OS** включает пять вкладок:

- **Approvals**: подключена к `allow.requests` для рассмотрения ожидающих запросов доступа.
- **Activity**: отображает объединённый журнал аудита Allow и Act.
- **Act**: вызывает контролируемые действия от фиксированного субъекта `ui:os-shell`.
- **Snip**: ищет записи в реестре буфера обмена.
- **Check**: показывает последний результат диагностики.

## HTTP-мост только для владельца

Публикует JSON-маршруты только для владельца в `ctx.webServer` с заголовком `cache-control: no-store`:

- `GET /api/os-shell/snapshot`, `POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`, `GET /api/os-shell/check/last`
- `GET /api/os-approvals`, `POST /api/os-approvals/:id/approve`, `POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## Инструменты агента

| Инструмент | Назначение |
| --- | --- |
| `os_shell_views` | Показать список зарегистрированных представлений OS Shell |
| `os_shell_open` | Запросить открытие зарегистрированного представления |
| `os_shell_close` | Запросить закрытие открытого представления |

## Безопасность и ограничения

- Работает только в памяти; никогда не выдаёт права и не одобряет запросы автоматически.
- Approvals требует человеческий идентификатор `by`, отклоняя префиксы `agent:`, `session:`, `tool:`, `plugin:`, `ui:` и самоодобрение.
- Вызовы Act из интерфейса выполняются под фиксированным субъектом `ui:os-shell` и проходят обычную проверку прав.

## Тесты и лицензия

```sh
cd packages/shell
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
