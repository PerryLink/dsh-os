# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Манифесты снимков файловой системы только для чтения с белым списком корней и планы восстановления для DeepSeek Harness (текущая версия репозитория: `0.2.2`; опубликованная версия в реестре: `0.2.1` — неопубликованные версии не объявляются последними в npm).

`dsh-timecapsule` (название продукта **Backup**) — это **инструмент инвентаризации и планирования только для чтения, а не движок резервного копирования**: он записывает манифесты метаданных, сравнивает два манифеста и строит планы восстановления (`add`/`overwrite`/`delete`), **никогда не копируя, не перемещая, не удаляя и не записывая файлы**.

> Имя `dsh-backup` в npm занято другим проектом; этот модуль публикуется как `dsh-timecapsule`.

**Не аффилировано с DeepSeek.** DeepSeek и DeepSeek Harness являются товарными знаками их соответствующих владельцев. Это независимый открытый проект сообщества.

## Установка

```sh
dsh plugin --profile web add dsh-timecapsule
```

Монтируется через `cordis.patch.yml` и предоставляет `ctx.backup`. Ноль зависимостей времени выполнения, Node.js 22.19+ (или 24.9+), без сборки.

## Хост-сервис и конфигурация

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // по умолчанию [process.cwd()]
  maxFiles: 10_000,               // жёсткий лимит: 10,000
  maxBytes: 100 * 1024 * 1024,    // жёсткий лимит: 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // жёсткий лимит: 10 MiB
  excludeSensitive: true,         // исключения чувствительных путей по умолчанию
  exclude: ['**/*.tmp'],          // дополнительные исключения
  hash: 'sha256',                 // опционально; по умолчанию содержимое не читается
})
```

`ctx.get('backup')` предоставляет `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore` и `forget`. Реестр и аудит хранятся только в памяти процесса.

## Снимки, сравнение и план восстановления

- `snapshot({ root, include?, exclude? })` — собирает метаданные в манифест `dsh.backup.snapshot/v1` (не переходит по символическим ссылкам).
- `diff(idA, idB)` — сравнивает манифесты по относительному пути `rel`, возвращая `added`, `removed`, `changed` без записи.
- `planRestore(id, { target })` — формирует план `dsh.backup.plan/v1` только для чтения (`execute: false`); отсутствующий `target` считается пустым и не создаётся.
- `audit(count?)` — возвращает до 200 последних записей аудита без имён файлов.

## Безопасность путей, чувствительные исключения и лимиты

- `root` и `target` должны быть абсолютными путями без `..` и NUL, канонизированными через `realpath` внутри `allowedRoots`; `/` и домашний каталог всегда запрещены (`E_FORBIDDEN_ROOT`).
- Исключения по умолчанию: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules` (инструменты агента не могут их отключить).
- Жёсткие лимиты: `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB; превышение завершается fail-closed с `E_LIMIT`.

## Инструменты агента и коды ошибок

| Инструмент | Аргументы | Результат |
| --- | --- | --- |
| `backup_snapshot` | `root` (обяз.), `include?`, `exclude?` | Манифест снимка |
| `backup_diff` | `idA`, `idB` (обяз.) | Отчёт `diff()` |
| `backup_plan_restore` | `id`, `target` (обяз.) | Отчёт `planRestore()` |

Коды ошибок: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`.

## Тесты

```sh
cd packages/backup
node --test
```

## Лицензия

MIT.

## Совместимость с DSH

- Адаптировано для **DeepSeek Harness `0.4.0-rc.1`** (жизненный цикл и контракт плагинов Cordis 4.x, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`).
