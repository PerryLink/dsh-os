# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Единая установка шести базовых модулей `dsh-os`: Act, Allow, Snip, Check, Kernel и Shell (текущая версия репозитория: `0.10.2`; зарегистрированная версия в npm: `0.10.1`; неопубликованная версия не является последней в npm).

`dsh-os-kit` — это мета-пакет Cordis, состоящий только из зависимостей, без бизнес-кода, сервисов и инструментов агента. Файл `index.js` содержит пустую точку входа, а вся функциональность находится в шести независимых модулях:

| Модуль | Пакет | Хост-сервис |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый пакет сообщества с открытым исходным кодом.

## Установить все шесть сразу

```sh
dsh plugin --profile web add dsh-os-kit
```

Пакет устанавливает все шесть модулей и монтирует их одним `insert` в `cordis.patch.yml`. Собственный `config` не поставляется, поэтому каждый модуль сохраняет настройки по умолчанию.

## Установить по отдельности

Каждый модуль публикуется отдельно, если нужна только часть набора:

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## Удаление пакета

```sh
dsh plugin --profile web remove dsh-os-kit
```

Удаление набора не затрагивает модули, установленные напрямую в профиль; модули, попавшие только как зависимости набора, могут быть удалены вместе с ним.

## Исключение для зависимостей

Контракт модулей `dsh-os` запрещает зависимости времени выполнения; **Kit — документированное исключение** (`"kit": true` в манифесте). Он не содержит логики выполнения и объявляет шесть совместимых semver-диапазонов: `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0` и `dsh-os-shell ^0.4.0`.

## Требования

Node.js 22.19+ (или 24.9+) и DSH `>=0.2.1-rc.2 <0.5.0-0`.

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл Cordis 4.x и контракт плагинов, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
