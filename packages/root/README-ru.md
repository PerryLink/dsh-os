# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Именованный и объяснимый реестр профилей окружения для DeepSeek Harness (текущая версия репозитория: `0.1.3`; зарегистрированная версия npm: `0.1.2`; неопубликованные версии репозитория не являются последним релизом npm).

**Root — это реестр и интерпретатор профилей окружения: он никогда не читает и не записывает `process.env`.** `ctx.env` и пять инструментов `root_*` хранят именованные профили с наследованием, правилами запрета и происхождением по ключам, вычисляя итоговое представление без изменения процессов, оболочек, прокси или файлов `.env`.

**Не аффилирован с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимый пакет сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM, без runtime-зависимостей, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

Предоставляет `set`, `get`, `list`, `remove`, `resolve(name, { layer }?)` и `explain(name, key)`, возвращая глубокие копии или структурированное происхождение.

## Схема профилей и разрешение

- **Валидация**: имена переменных соответствуют `^[A-Z_][A-Z0-9_]*$`; `vars` проверяет значения на признаки секретов (ошибка `secret_in_vars`; используйте `secretRefs`); `proxy` запрещает встроенные учётные данные; `deny` поддерживает регистронезависимые glob-шаблоны (`A-Z a-z 0-9 _ . * -`, макс. 128 символов); неизвестные поля отклоняются.
- **Наследование и потолок видимости**: `resolve()` объединяет предков до цели по `vars`/`secretRefs`, `proxy` (по полям), `pathPrepend` (дедупликация с сохранением порядка) и `deny` (объединение переносится в `denied`). `{ layer }` соблюдает `user < workspace < agent` и выдаёт `layer_forbidden` выше потолка; `explain()` не раскрывает значения запрещённых ключей.

## Сохранение состояния

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

При задании `stateFile` каждый вызов `set`/`remove` атомарно записывает `{ "version": 1, "profiles": [...] }` с правами `0600` (откат памяти при ошибке записи); повреждённый файл вызывает `state_invalid`.

## Инструменты агента

| Инструмент | Назначение |
| --- | --- |
| `root_set` | Создать или заменить профиль (всегда сохраняется с `trust: agent`, `scope: agent`) |
| `root_get` | Прочитать профиль (ошибка `profile_not_found`) |
| `root_list` | Показать список всех профилей |
| `root_resolve` | Разрешить профиль с потолком `agent` (без аргумента `layer`) |
| `root_explain` | Объяснить источник, переопределения или причину запрета ключа с потолком `agent` |

## Безопасность и ограничения

- Без инъекции переменных окружения, установки прокси или разрешения учётных данных; `root_set` не может создавать профили выше уровня доверия `agent`; проверка секретов в `vars` носит вспомогательный характер и не заменяет хранилище секретов.

## Тесты и лицензия

```sh
cd packages/root
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
