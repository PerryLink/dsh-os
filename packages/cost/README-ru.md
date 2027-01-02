# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Опциональный адаптер стоимости для DeepSeek Harness: проброс счётчика, локальный реестр бюджетов в USD и предварительный шлюз (текущая версия репозитория: `0.1.2`; опубликованная версия в реестре: `0.1.1` — неопубликованные версии не объявляются последними в npm).

**Этот модуль — адаптер, а не счётчик.** Используйте вместе с `dsh-cost-meter` для сводок расходов; `dsh-price` (название продукта **Cost**) отвечает только за локальные бюджеты USD и предварительный шлюз — он **не считает токены, не рассчитывает цены, не хранит историю трат и не делает сетевых запросов**.

> Имя `dsh-cost` в npm занято другим проектом; этот модуль публикуется как `dsh-price`.

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый открытый проект сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

Ноль зависимостей времени выполнения, без сборки, Node.js 22.19+ (или 24.9+).

## Разграничение ответственности

| Возможность | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| Подсчёт токенов, тарифы и реестр трат | да | **нет** |
| Чтение установленного счётчика | — | да (`ctx.costMeter` / `ctx.cost`) |
| Локальный реестр бюджетов USD | опционально встроен | **да** (`ctx.cost`) |
| Предварительный шлюз бюджета (`E_LIMIT`) | — | **да** |
| Сеть / телеметрия | своя политика | **нет** |

Без счётчика `summary()` сообщает о недоступности, а реестр бюджетов и шлюз продолжают работать.

## Хост-сервис `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// При превышении: { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` сначала проверяет `ctx.costMeter` (пропуская себя) и извлекает `today`, `month`, `total`, `budgetUsed` из `getState()`; никогда не бросает исключений и возвращает `{ available: false, reason }`.
- Бюджеты хранятся по ключу `(scope, period)` (`scope`: точное имя или `global`/`*`; `period`: `session`/`day`/`month`/`total`). `check()` строго проверяет все подходящие бюджеты, возвращая `E_LIMIT` при превышении; неверные аргументы вызывают `E_INVALID_ARGUMENT`.
- По умолчанию в памяти; передайте `{ stateFile }` для атомарного JSON-хранения (версия `1`). Повреждённый файл завершается fail-closed с `E_STATE` при монтировании.

## Инструменты агента

- `cost_summary` — без аргументов; возвращает `summary()`.
- `cost_budget_set` — обязательный `limitUsd`; необязательные `scope`, `period`.
- `cost_budget_check` — обязательный `estimatedUsd`; необязательные `scope`, `spentUsd`, `period`; при превышении возвращает `{ allowed: false, code: 'E_LIMIT' }`.

## Тесты

```sh
cd packages/cost
node --test
```

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
