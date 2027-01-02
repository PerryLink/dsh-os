# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの読み取り専用・許可ルート限定ファイルシステムスナップショットマニフェストおよび復元プランナー（リポジトリ現在バージョン：`0.2.2`、npm 登録済みバージョン：`0.2.1`。未公開バージョンを npm 最新版とは主張しません）。

`dsh-timecapsule`（製品名 **Backup**）は**読み取り専用のインベントリ兼プランナーであり、バックアップ実行エンジンではありません**。メタデータマニフェストの記録、2 つのマニフェストの差分比較、復元プラン（追加・上書き・削除予定パス）の出力のみを行い、**コピー・移動・削除・書き込みは一切行いません**。

> npm の `dsh-backup` は別プロジェクトのため、本モジュールは `dsh-timecapsule` として公開されています。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness はそれぞれの所有者の商標です。本パッケージは独立したコミュニティオープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-timecapsule
```

`cordis.patch.yml` でマウントされ `ctx.backup` を提供します。ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）、ビルド不要です。

## ホストサービスと設定

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // 既定 [process.cwd()]
  maxFiles: 10_000,               // 上限 10,000
  maxBytes: 100 * 1024 * 1024,    // 上限 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // 上限 10 MiB
  excludeSensitive: true,         // 既定の機密パス除外
  exclude: ['**/*.tmp'],          // 追加除外パターン
  hash: 'sha256',                 // 任意（既定ではファイル内容を読まない）
})
```

`ctx.get('backup')` は `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore`, `forget` を提供します。台帳と監査ログはメモリ内のみに保持されます。

## スナップショット・差分・復元プラン

- `snapshot({ root, include?, exclude? })` — メタデータを再帰収集し `dsh.backup.snapshot/v1` マニフェストを生成します（シンボリックリンクは追跡しません）。
- `diff(idA, idB)` — 相対パス `rel` で比較し `added` / `removed` / `changed` を返します（書き込みなし）。
- `planRestore(id, { target })` — 読み取り専用の `dsh.backup.plan/v1`（`execute: false`）を生成します。存在しない `target` は空として扱い作成しません。
- `audit(count?)` — 最新 200 件までの監査記録を返します（ファイル名一覧は含みません）。

## パス安全性・機密除外・上限

- `root` と `target` は `..` と NUL を含まない絶対パスであり、`realpath` 後に `allowedRoots` 内である必要があります。`/` およびホームディレクトリは常に拒否されます（`E_FORBIDDEN_ROOT`）。
- 既定除外パターン：`**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules`（エージェントツールから無効化不可）。
- ハード上限：`maxFiles` 10,000、`maxBytes` 100 MiB、`maxFileBytes` 10 MiB。超過時はフェイルクローズで `E_LIMIT`。

## エージェントツールとエラーコード

| ツール | 引数 | 結果 |
| --- | --- | --- |
| `backup_snapshot` | `root`（必須）, `include?`, `exclude?` | スナップショットマニフェスト |
| `backup_diff` | `idA`, `idB`（必須） | `diff()` レポート |
| `backup_plan_restore` | `id`, `target`（必須） | `planRestore()` レポート |

エラーコード：`E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`。

## テスト

```sh
cd packages/backup
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
