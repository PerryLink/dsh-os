# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Семейство **примитивов уровня ОС для DeepSeek Harness**: 11 основных модулей (Act, Allow, Snip, Check, Nest, Trigger, Seek, Trace, Stage, Ring, Root), 5 необязательных модулей (Help, Context, Cost, Backup, Notify), а также тонкий контракт, необязательная UI-оболочка, CLI каталога и kit, содержащий только зависимости.

Модули остаются компактными и независимыми: один сервис Host, ≤6 инструментов агента, ноль зависимостей времени выполнения, независимый semver, отсутствие перекрёстных импортов между модулями. Контракт (`dsh-os-contract`) и необязательная оболочка — единственные общие слои; kit не содержит бизнес-кода. Все 23 подпакета согласованы с **DeepSeek Harness `0.4.1-alpha.1`** (поддерживают параллельное выполнение `isConcurrencySafe` только для чтения в режиме PTC `run_code` по умолчанию и строгую `output.schema`, сохраняя совместимость с `0.4.0-rc.1`).

<!-- automd:compat -->
> **Совместимость**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (согласовано с `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Лицензия `MIT` · Последняя проверка `dsh-v0.4.1-alpha.1` (2026-12-29)
<!-- /automd:compat -->

> **Не связано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев. Это независимые пакеты сообщества под лицензией MIT.

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="Главное изображение dsh-os" width="720">
</p>

![Схема структуры dsh-os](docs/assets/dsh-os-flow-v5-light.svg)

![Демо dsh-os](docs/assets/dsh-os-demo.gif)

[![Карточка терминала: dsh-check выводит "Check REGRESSION" и завершается с кодом 1](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**Запускается за 10 минут:** [`examples/os-kit`](examples/os-kit/README.md) включает два демо без зависимостей — Allow + Act + Snip (отказ → 30-минутный Grant → разрешение → отзыв → отказ) и регрессионный шлюз Check. `node examples/os-kit/demo.mjs` не требует установки или публикации пакетов (рекомендуется Node `^24.22.3 || >=26.13.1`).

**Документация:** [Быстрый старт](docs/quickstart.md) ·
[Справочник ИИ](docs/ai-handbook.md) ·
[Оценка на реальной модели](docs/eval-real.md) (10 сценариев, 19/20) ·
[Веб-мост одобрений](docs/presets/web-approval.md) ·
[Архитектура 0.3](docs/architecture-0.3.md) ·
[Карточки возможностей ИИ](docs/ai-capability-cards.md) ·
[План валидации](docs/validation/PLAN.md) ·
[Статус валидации](docs/validation/STATUS.md) ·
[Локальный smoke (0.2.0)](docs/validation/SMOKE.md) ·
[Рецепты](docs/recipes/) (шлюз CI, записи агента, буфер обмена) ·
[Устранение неполадок](docs/troubleshooting.md).

## Пакеты

| Продукт | Пакет | Статус | Дизайн / Описание |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0 (доказательство одного одобрения) | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0 (одноразовые Grant) | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0 (захват + метка taint) | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0 (раннер + конверт) | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0 (нагрузка + taint) | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0 (трассировка + taint) | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0 (memento + проверка ссылок) | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0 (адаптеры macOS/Windows) | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0 (доставка по Grant) | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 опционально | диагностика установки / первый запуск |
| **Context** | `dsh-scene` | 0.1.0 опционально | протокол провайдера контекста |
| **Cost** | `dsh-price` | 0.1.0 опционально | адаптер для `dsh-cost-meter` |
| **Backup** | `dsh-timecapsule` | 0.2.0 опционально | снапшот по белому списку / план восстановления |
| **Notify** | `dsh-buzz` | 0.1.0 опционально | реестр каналов / маршрутизатор внимания |
| **Shell** | `dsh-os-shell` | 0.4.0 опционально | защищённая от инъекций панель одобрений/активности |
| **CLI** | `dsh-os-cli` | 0.2.0 инструмент | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 библиотека | протоколы result/error/handle |
| **Kit** | `dsh-os-kit` | 0.10.0 мета-пакет | устанавливает 6 актуальных модулей |
| **Kernel** | `dsh-os-kernel` | 0.6.0 ядро | чистый мост одного одобрения |
| **MCP** | `dsh-os-mcp` | 0.2.0 инструмент | только чтение по умолчанию + путь одобрения записи |
| **A2A** | `dsh-os-a2a` | 0.1.0 инструмент | прототип agent card + протокола задач |

**Все пакеты не имеют scope (unscoped).** Если точное короткое имя уже занято или заблокировано правилом схожести имён npm, используется близкое имя: **Check → `dsh-canary`**, **Root → `dsh-runtime-env`**, **Trace → `dsh-record`**, **Context → `dsh-scene`**, **Cost → `dsh-price`**, **Backup → `dsh-timecapsule`**, **Notify → `dsh-buzz`**. Названия продуктов остаются Check/Root/Trace/Context/Cost/Backup/Notify.

## Установка

```sh
# one-shot: core four + Kernel + Shell
dsh plugin --profile web add dsh-os-kit

# or individually
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-nest
dsh plugin --profile web add dsh-trigger
dsh plugin --profile web add dsh-seek
dsh plugin --profile web add dsh-stage
dsh plugin --profile web add dsh-ring
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-runtime-env
dsh plugin --profile web add dsh-record

# AI gateway kernel (capability registry + os_* verbs)
dsh plugin --profile web add dsh-os-kernel

# optional small modules
dsh plugin --profile web add dsh-help
dsh plugin --profile web add dsh-scene
dsh plugin --profile web add dsh-price
dsh plugin --profile web add dsh-timecapsule
dsh plugin --profile web add dsh-buzz
dsh plugin --profile web add dsh-os-shell

# catalog CLI (no network, prints install plans)
npm i -g dsh-os-cli
dsh-os list
dsh-os doctor
dsh-os approvals list --state ~/.dsh/allow.json

# read-only MCP server prototype
npm i -g dsh-os-mcp
dsh-os-mcp --help

# A2A agent-card/task prototype (stdio)
npm i -g dsh-os-a2a
dsh-os-a2a --help
```

## Структура репозитория

```
packages/    по одному npm-пакету на каждый примитив
examples/    запускаемые демо без зависимостей
docs/        проектные заметки и контракт реализации
scripts/     скрипты генерации, тестирования и публикации
```

## Текущий статус

Все 23 пакета предоставляют MVP 0.1.x–0.4.x: сервисы, инструменты агента, тесты и манифест бандла (библиотеки/CLI где применимо). В 0.2.0 добавлены реальные адаптеры; в 0.3.0 — ядро + поток запросов разрешений + файловые действия Act + контроль человеком (headless-раннер Check, захват буфера обмена Snip, источники agent/fs/webhook Trigger, провайдеры locator/memento Seek, окна macOS/Windows Stage, адаптер memento Trace, каналы webhook/ntfy/console Ring и React-оболочка). В 0.4.0 добавлены одноразовые/лимитированные Grant (Allow 0.4), мост ядра для старых инструментов, одобрение записи в MCP, более безопасные запуски Check и четырёхмодульный `dsh-os-kit` 0.4. `node scripts/test-all.mjs` запускает 21 набор тестов; `npm run verify` выполняет полную проверку релиза из четырёх шлюзов. Подробности об устанавливаемых модулях и ограничениях см. в [примечаниях к выпуску 0.4](docs/community/release-notes-0.4.md).

## Разработка

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI и выпуск

CI (`.github/workflows/ci.yml`) выполняется на матрице Node 24 / 26 с включённым кэшем npm и последовательно запускает четыре шлюза:

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` выполняет `npm pack --dry-run --json` для каждого `packages/*` и падает, если в архиве отсутствуют `package.json`, `index.js`, `cordis.patch.yml`, `README.md` или `LICENSE`.
- `check-versions` падает при некорректной `version`, диапазоне `engines.dsh` без верхней границы, `publishConfig.registry` не на npmjs или непустых `dependencies`.

Локально ту же последовательность вместе с тестами пакетов запускает `npm run verify`.

Релизы **никогда не публикуются автоматически**. `.github/workflows/release.yml` запускается только вручную (`workflow_dispatch`): принимает список `package` через запятую (например `act,allow` или `dsh-act`), прогоняет те же шлюзы на Node 24, затем упаковывает выбранные пакеты через `npm pack` и загружает архивы как артефакт сборки. Публикация выполняется мейнтейнером вручную: требуется секрет `NPM_TOKEN` (гранулярный токен npm только для `dsh-*`), защищённая одобрением среда и явный `npm publish` проверенных архивов. Воркфлоу никогда не запускает `npm publish`.

## Сообщество / Валидация

- **Пакет подачи (подготовлен, не отправлен):** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) — ровно одна запись (`dsh-allow`); [готовность dsh-market](docs/community/dsh-market.md) — ожидает слияния awesome. [launch.md](docs/community/launch.md) сохранён как историческая заметка.
- **Примечания к выпуску 0.4:** [中文 / English](docs/community/release-notes-0.4.md).
- **Прогресс валидации:** [STATUS](docs/validation/STATUS.md) — на 2026-11-21: **0/10 интервью с дизайн-партнёрами, 0/3 активных внешних установок, 0/1 Check POC**; дымовые проверки мейнтейнера вынесены в [SMOKE.md](docs/validation/SMOKE.md). Без выдуманных данных.
- **Официальный пост в Discussions:** **не опубликован** — действие остановлено пользователем. Единственный активный путь — awesome → dsh-market.
- **Upstream RFC (предложения, не требования):** [`ctx.actions`](docs/rfcs/ctx-actions.md), [`ctx.grant`](docs/rfcs/ctx-grant.md), [`ctx.triggers`](docs/rfcs/ctx-triggers.md).
- **Телеметрия:** [docs/telemetry.md](docs/telemetry.md) — выключена по умолчанию; среда выполнения по умолчанию не содержит телеметрии или сетевого кода.
- **Участие:** [CONTRIBUTING.md](CONTRIBUTING.md), [шаблоны issue](.github/ISSUE_TEMPLATE/) и [шаблон PR](.github/PULL_REQUEST_TEMPLATE.md).
- **Не связано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками соответствующих владельцев.

## Лицензия

MIT.
