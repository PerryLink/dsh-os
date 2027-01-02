# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> SLA согласований, подтверждение, эскалация и неизменяемые квитанции аудита для DeepSeek Harness с опциональной доставкой через webhook/ntfy под контролем Grant от Allow (текущая версия репозитория: `0.4.1`; зарегистрированная версия в npm: `0.4.0`; неопубликованная версия не является последней в npm).

**Ring — это журнал SLA согласований, а не приложение уведомлений и не канал удалённого одобрения.** По умолчанию работает полностью офлайн: каналы выключены, URL не заданы, сокеты не открываются, все шаги фиксируются как локальные неизменяемые квитанции. `ack` не является одобрением, `ring_notify` лишь оповещает, а итоговое решение принимает Web/хост-интерфейс.

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый пакет сообщества с открытым исходным кодом.

## Установка

```sh
dsh plugin --profile web add dsh-ring
```

Ноль зависимостей во время выполнения, чистый ESM, Node.js 22.19+ (или 24.9+).

## Хост-сервис `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. Хост выдаёт Grant на исходящую отправку (Ring сам никогда не выдаёт Grants)
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. Явное включение каналов (конфигурация не выполняет сетевой I/O)
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

Предоставляет `raise`, `configureChannels`, `channels`, `notify`, `tick`, `ack`, `escalate`, `resolve`, `list`, `get` и `receipts`.

## Каналы уведомлений и отправка под контролем Grant

- **Офлайн по умолчанию**: реестр каналов изначально пуст; включается явно через `channels` в конфигурации плагина или `configureChannels({ webhook?, ntfy?, console? })`. `webhook` поддерживает HMAC `X-Ring-Signature: sha256=<hex>` и таймаут 5 с; `ntfy` по умолчанию использует `https://ntfy.sh`; `console` пишет только в stdout. Полезная нагрузка не содержит причин, аргументов инструментов, путей, секретов и обратных вызовов одобрения.
- **Контроль через Grant**: перед отправкой проверяет `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })`. `requireGrant` по умолчанию `true` (`false` только для тестов/миграции). Автоматический `tick()` использует заданный `subject` и при отсутствии прав пишет квитанцию `blocked`; `notify()`/`ring_notify` отклоняют отсутствие `subject` с `E_INVALID_ARGUMENT`, а отсутствие Grant — с `E_DENIED` (`subcode: 'grant_required'`) без записи квитанции.

## Состояния SLA и неизменяемые квитанции

- **Цепочка по умолчанию**: `t0 = 0 s (local)`, `t1 = 3 min (local)`, `t2 = 10 min (webhook)`, `t3 = 30 min (voice)`, истечение через 60 мин (`expired`). Подтверждённые (`ack`) кейсы прекращают эскалацию; истёкшие открываются только явным `escalate(id, { to })` (решения помечаются `late`); каждый `tick` выпускает не более одной догоняющей эскалации высшего уровня.
- **Неизменяемые квитанции**: `kind` принимает `delivery`, `blocked`, `escalation`, `ack`, `decision` или `expiry` со стабильным `dedupeKey` (`<caseId>:t<level>:<channel>`), хранятся замороженными и возвращаются копиями.

## Инструменты агента

| Инструмент | Аргументы |
| --- | --- |
| `ring_raise` | `source`, опц. `risk`, `ttlMs`, `escalationChain` |
| `ring_ack` | `id`, `by` |
| `ring_escalate` | `id`, опц. `to` |
| `ring_list` | опц. `status` |
| `ring_receipts` | `id` |
| `ring_channels` | нет |
| `ring_notify` | `id`, опц. `channel` (передаёт строго `exec.subject`) |
| `ring_tick` | опц. `at` (epoch ms) |

Инструмент `ring_resolve` намеренно не открыт модели: окончательное решение фиксирует только человек/хост.

## Коды ошибок

| Код | Значение |
| --- | --- |
| `E_STATE` | Недопустимый переход состояния (например, `ack`/`resolve` для закрытого/истёкшего кейса) |
| `E_NOT_FOUND` | Неизвестный `id` кейса |
| `E_INPUT` | Некорректные аргумент, риск, статус, метка времени, цель или конфигурация канала |
| `E_INVALID_ARGUMENT` | Вызов `notify()`/`ring_notify` без `subject` при включённом `requireGrant` |
| `E_DENIED` | Отсутствует активный Grant `ring:notify` (`subcode: 'grant_required'`) |
| `E_TTL` / `E_CHAIN` | Некорректный `ttlMs` или некорректная/дублирующаяся цепочка эскалации |
| `E_UNAVAILABLE` | Канал не настроен, ошибка доставки или таймаут |

## Границы ответственности

- Без персистентности, телеметрии, входящего веб-сервера, удалённого одобрения и автоматического доступа в сеть; таймаут по умолчанию 5 с, а ошибка никогда не становится решением об одобрении.

## Тесты и лицензия

```sh
cd packages/ring
node --test
```

Лицензия: MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл Cordis 4.x и контракт плагинов, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
