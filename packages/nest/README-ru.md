# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Версионируемый реестр профилей рабочих пространств для DeepSeek Harness: контекст, пресеты разрешений, ссылки окружения и значения по умолчанию (текущая версия репозитория: `0.1.1`; зарегистрированная версия в npm: `0.1.0`; неопубликованная версия не является последней в npm).

**Этот модуль — валидируемый версионируемый реестр профилей, а не активный движок применения политик.** Он хранит профили, показывает изменения через `diff` и вычисляет одношаговое наследование (`global` → рабочее пространство); автоматический поиск `nest.profile.yml` и применение к сессиям/песочницам пока не выполняются.

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый пакет сообщества с открытым исходным кодом.

## Установка

```sh
dsh plugin --profile web add dsh-nest
```

Чистый ESM, ноль зависимостей во время выполнения, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// или прямое создание с опциональным файлом состояния stateFile:
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // слияние только для чтения: global -> workspace
nest.diff('/work/acme', { title: 'Acme 2' }) // предпросмотр без записи
```

Предоставляет `set`, `get`, `list`, `resolve`, `diff` и `remove`. Без `stateFile` все данные хранятся только в памяти процесса.

## Схема профилей и наследование

- **Валидация схемы**: поддерживает `path` (нормализованный абсолютный путь или `"global"`), `title`, `contextFiles`, `permissionPreset`, `envProfile` (только ссылка, без секретов), `defaults` (`{ model?, reasoning? }`), `skills`, `lifecycle` (`{ ttlDays?, archiveAfterDays? }`), `owners` и `version` (целое ≥ 1). Некорректные данные возвращают стабильные коды `code`.
- **Одношаговое наследование (`resolve`)**: `GLOBAL` (`"global"`) служит базой; скаляры переопределяются рабочим пространством, `contextFiles`/`skills`/`owners` объединяются без дубликатов (сначала global), а `defaults`/`lifecycle` объединяются поверхностно; если оба отсутствуют, выбрасывается `E_NOT_FOUND`.

## Версионирование, `diff` и персистентность

- **Оптимистичное версионирование**: новый профиль начинается с `version: 1`; `set()` заменяет запись целиком и увеличивает версию на 1; устаревшая или неверная версия вызывает `E_VERSION` без изменения записи.
- **`diff(path, patch)`**: валидирует и нормализует как `set()` без записи, возвращая `{ path, created, hasChanges, changes, current, next }`.
- **Атомарная персистентность**: при задании `stateFile` записывает незашифрованный JSON через временный файл + `rename` с правами `0600` (каталог `0700`); повреждённый снимок вызывает `E_STATE_INVALID`.

## Инструменты агента

| Инструмент | Аргументы | Результат |
| --- | --- | --- |
| `nest_set` | `path` (обяз.), `profile` (обяз. объект) | `{ profile }` |
| `nest_get` | `path` (обяз.) | `{ profile }` (`E_NOT_FOUND` если нет) |
| `nest_list` | нет | `{ profiles }` |
| `nest_diff` | `path` (обяз.), `patch` | результат `diff()` |
| `nest_remove` | `path` (обяз.) | `{ path, removed }` |

Все инструменты принимают `"global"` и работают только с реестром Nest, не затрагивая файлы, разрешения и переменные среды.

## Границы ответственности

- Без поиска и отслеживания `nest.profile.yml`; без применения к сессиям/песочницам; без вызовов Root, Allow или Check; без сети, таймеров, шифрования и синхронизации между машинами.

## Тесты и лицензия

```sh
cd packages/nest
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл Cordis 4.x и контракт плагинов, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
