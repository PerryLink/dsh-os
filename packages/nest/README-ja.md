# Nest · `dsh-nest`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けバージョン管理付きワークスペースプロファイル台帳：コンテキスト・権限プリセット・環境参照・既定値を一元記録（リポジトリ現在版：`0.1.1`、npm 登録版：`0.1.0`；未公開版は npm 最新版ではありません）。

**本モジュールは検証済み・バージョン管理付きのプロファイル台帳（ledger）であり、実行時ポリシー適用器ではありません。** バージョン付き保存・`diff` プレビュー・1 段階継承解決（`global` → ワークスペース）を提供し、`nest.profile.yml` の自動検出やセッション・サンドボックス・環境変数への適用は行いません。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティ製オープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-nest
```

純粋 ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）対応。

## ホストサービス `ctx.nest`

```js
import { GLOBAL, NestService } from 'dsh-nest'

const nest = ctx.get('nest')
// または stateFile 永続化付きで単独インスタンス化：
const localNest = new NestService({ stateFile: '/path/to/nest-state.json' })

nest.set(GLOBAL, { contextFiles: ['AGENTS.md'], permissionPreset: 'read-only' })
nest.set('/work/acme', { title: 'Acme', envProfile: 'root:acme-dev', skills: ['pdf'] })
nest.resolve('/work/acme') // 読み取り専用で global -> workspace をマージ
nest.diff('/work/acme', { title: 'Acme 2' }) // 書き込まずに変更をプレビュー
```

`set`・`get`・`list`・`resolve`・`diff`・`remove` の 6 メソッドを提供し、`stateFile` 未指定時はプロセスメモリ上のみで動作します。

## プロファイルスキーマと継承

- **スキーマ検証**：`path`（正規化済み絶対パスまたは `"global"`）、`title`、`contextFiles`、`permissionPreset`、`envProfile`（参照 ID のみ、平文シークレット不可）、`defaults`（`{ model?, reasoning? }`）、`skills`、`lifecycle`（`{ ttlDays?, archiveAfterDays? }`）、`owners`、`version`（1 以上の整数）を検証。相対パス・NUL 文字・未知フィールド・負の日数は安定した `code` 付きエラーを送出します。
- **1 段階継承（`resolve`）**：`GLOBAL`（`"global"`）を基底とし、スカラー項目はワークスペースが上書き、`contextFiles`/`skills`/`owners` はグローバル優先で重複排除和集合、`defaults`/`lifecycle` は浅いマージ。いずれも未登録なら `E_NOT_FOUND`。

## バージョン管理・`diff`・永続化

- **楽観的バージョン管理**：新規は `version: 1`、`set()` ごとにレコード全体を上書きして 1 増加；古い版や不正版は `E_VERSION` を返し既存レコードを保護します。
- **`diff(path, patch)`**：`set()` と同等に検証・正規化し、書き込まずに `{ path, created, hasChanges, changes, current, next }` を返します。
- **原子永続化**：`stateFile` 指定時は一時ファイル + `rename` によりモード `0600`（親ディレクトリ `0700`）で非暗号化 JSON を原子保存；破損スナップショットは `E_STATE_INVALID`。

## エージェントツール

| ツール | 引数 | 返却 |
| --- | --- | --- |
| `nest_set` | `path`（必須）、`profile`（必須オブジェクト） | `{ profile }` |
| `nest_get` | `path`（必須） | `{ profile }`（未登録時は `E_NOT_FOUND`） |
| `nest_list` | なし | `{ profiles }` |
| `nest_diff` | `path`（必須）、`patch` | `diff()` の結果 |
| `nest_remove` | `path`（必須） | `{ path, removed }` |

全ツールで `"global"` が利用可能で、Nest 台帳のみを操作しワークスペースファイル・権限・環境変数には触れません。

## 責務境界

- `nest.profile.yml` の探索やファイル監視なし；セッション/サンドボックス/権限の強制適用なし；Root・Allow・Check の呼び出しなし；ネットワーク I/O・タイマー・暗号化・複数機同期なし。

## テストとライセンス

```sh
cd packages/nest
node --test
```

ライセンス：MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルとプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
