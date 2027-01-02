# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Отзываемые разрешения (Grants) и готовый к аудиту центр прав для DeepSeek Harness (текущая версия репозитория: `0.4.1`; опубликованная версия в реестре: `0.4.0` — неопубликованные версии не объявляются последними в npm).

`dsh-allow` предоставляет хост-интерфейс `ctx.allow` и инструменты для модели (`request`/`wait`/`list`/`check`), по умолчанию в памяти с опциональной атомарной JSON-персистентностью (`fsync`). Одобрение работает по двухэтапному протоколу: модель может создать лишь ожидающий `Request`, решение принимает только человек через `approve`/`deny`, и одобрение в той же атомарной записи создаёт `Grant` с бюджетом использований (по умолчанию 1, атомарно списывается до выполнения действия).

> **Это плоскость управления, а не песочница. Внеочередная авторизация обеспечивается через Grants.**

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый открытый проект сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-allow
```

Ноль зависимостей времени выполнения, без сборки, Node.js 22+.

## Интеграция с хостом и API сервиса

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| Метод | Результат |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | Ожидающий `Request` (`maxUses` в `1..100`; привилегированные поля дают `E_PRIVILEGED`) |
| `approve({ id, by, scope?, maxUses? = 1 })` | `{ request, grant }`, привязанный к `requestHash` в одной атомарной записи; может только сужать область/бюджет |
| `deny({ id, by, reason })` | `{ request }`; терминально и идемпотентно |
| `requests({ status?, subject? })` | `Request[]`, отфильтрованные по точному `status`/`subject` |
| `wait(id, { timeoutMs?, subject? })` | Опрос текущего `Request` (5 с по умолчанию, макс. 25 с) |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | Устаревший админ-путь прямой выдачи |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`; списывает 1 использование при успехе |
| `revoke(id, { subject }?)` | Отзывает `Grant` (идемпотентно) |
| `list(filter?)` | Отфильтрованные `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | События аудита (до 200 проверок, 2000 всего) и счётчики |

Области поддерживают `*`, префиксные шаблоны (`repo:*`), точное совпадение (`repo:src`) и массивы. TTL по умолчанию: 24 часа для Grants (макс. 30 дней), 10 минут для Requests (макс. 30 минут).

## Инструменты агента

По умолчанию доступны: `allow_check`, `allow_request`, `allow_wait`, `allow_requests` (модель не может одобрять или выдавать Grants). Инструменты администратора (`allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list`) регистрируются только при явном `exposeAdminTools: true`.

- `allow_check` — проверяет `subject`/`capability`/`scope`, списывает 1 использование и возвращает `remainingUses`.
- `allow_request` — создаёт ожидающий `Request` (`maxUses` по умолчанию 1, макс. 100).
- `allow_wait` — опрашивает состояние одного запроса (5 с по умолчанию, макс. 25 с).
- `allow_requests` — выводит только ожидающие запросы указанного `subject`.

## Персистентность

По умолчанию в памяти. Задайте `config.stateFile` для сохранения Grants, Requests, счётчиков и аудита через временный файл `0600` + `fsync` + атомарный `rename` (версия схемы `2`, совместима с CLI `dsh-os approvals`). Повреждённый файл завершается fail-closed с `E_STATE`.

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## Модель безопасности

- **Fail closed**: неизвестные, просроченные, отозванные, исчерпанные или повреждённые состояния никогда не разрешают доступ; сбой записи откатывает счётчик в памяти.
- **Нет самоодобрения модели**: стандартные инструменты не могут одобрять или выдавать Grants.
- **Привязка и атомарное списание**: `approve` проверяет `requestHash` и по умолчанию выдаёт 1 использование против повторов.
- **Приоритет запрета и отсутствие секретов**: не переопределяет запреты DSH; не храните секреты в `evidence`.

## Тесты

```sh
cd packages/allow
node --test
```

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
