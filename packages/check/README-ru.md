# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Канареечный детектор регрессий обновлений для DeepSeek Harness (текущая версия репозитория: `0.4.2`; опубликованная версия в реестре: `0.4.1` — неопубликованные версии не объявляются последними в npm).

`dsh-canary` (название продукта **Check**) — это **канареечный детектор регрессий, а не проверка обновлений**: сравнивает парные запуски (базовый и кандидат) по четырём измерениям (`result`, `trajectory`, `cost`, `approvals`) и завершает CI с ошибкой только при реальной регрессии. `check_compare` сохраняет `dsh.check.diff/v1` и добавляет конверт `os.result/v1`; `dsh-check run` запускает `dsh --profile headless --json` на каждую задачу (требуются DSH checkout/CLI и ключ модели; `check_run` требует Allow Grant, бюджет и аудит).

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый открытый проект сообщества.

## Установка

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Как плагин Cordis:

```sh
dsh plugin --profile web add dsh-canary
```

Требуется Node.js 22.19+ (или 24.9+). Ноль зависимостей времени выполнения.

## CLI и раннер (Runner)

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

Коды возврата: `0` — `pass`/`warning` или все задачи успешны; `1` — `regression` или сбой задачи; `2` — ошибка аргументов/ввода (например, отсутствие `--dsh-bin`).

Программное использование:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

Таймаутом управляет раннер (`SIGINT`, затем `SIGKILL` через 5 с). stdout ограничен 2 MiB, stderr — 64 KiB.

## Безопасность по умолчанию

- **Сначала Grant**: `check_run` требует Allow Grant для `check:run` (или `act:invoke:check.run`); при отсутствии завершается fail-closed с `E_DENIED`.
- **Бюджетные лимиты**: `maxRunsPerHour` (по умолчанию 10) и при наличии `costMeter` — `maxCostUsd` (по умолчанию 5); при превышении возвращается `E_LIMIT`.
- **Очищенная среда и фиксация бинарника**: наследуются только `PATH`, `HOME`, `DSH_*`, `NODE_*` (`NODE_OPTIONS` и API-ключи хоста удаляются); `allowedDshBins` ограничивает `dshBin`.
- **Аудит**: записывает метаданные в `ctx.check.audit()` (последние 200 записей), не сохраняя тексты промптов.

## Правила сравнения и JSON-отчёт

| Измерение | Изменение | Вердикт |
| --- | --- | --- |
| result | Любое глубокое отличие или пропавшая задача | **regression** |
| trajectory | Рост `errors` | **regression** |
| trajectory | Рост `steps` или `toolCalls` **> 20 %** | warning |
| cost | Рост `usd` **> 25 %** | warning |
| approvals | Рост `asked` или `rejected` | warning |

Пороги строгие (ровно +20 % / +25 % не считаются предупреждением). Предупреждения оставляют код `0`; не-flaky регрессия возвращает `1`. `--json` выводит `dsh.check.diff/v1`.

## Плагин Cordis и инструменты агента

Монтируется через `cordis.patch.yml` и предоставляет `ctx.check` (`compare`, `run`, `audit`):

- `check_compare` — принимает `old`, `new` и необязательный `allowFlaky`, возвращает `dsh.check.diff/v1` и конверт `os.result/v1`.
- `check_run` — регистрируется только при заданном `dshBin` или переданном `runner`, с проверкой Grant, бюджета и аудита.

## Тесты

```sh
cd packages/check
node --test
```

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`).
