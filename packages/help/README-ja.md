# Help · `dsh-help`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> `dsh-os` モジュール群向けの読み取り専用インストール診断・初回実行ウィザード（リポジトリ現在版：`0.1.2`、npm 登録版：`0.1.1`；未公開版は npm 最新版ではありません）。

`dsh-help` はホストサービス `ctx.help` と 3 つの読み取り専用エージェントツールを提供します。現在の Cordis コンテキストを読み取って診断結果と順序付きインストール計画を返すのみで、**インストール実行・子プロセス起動・ファイル書き込み・ネットワーク通信は一切行いません**。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティ製オープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-help
```

ランタイム依存ゼロ、ビルド不要、Node.js 22.19+（または 24.9+）対応。

## ホストサービス `ctx.help`

```js
import { apply } from 'dsh-help'

const help = apply(ctx) // ctx.provide('help', service) を呼び出し
// またはコンテキストから取得：
const help = ctx.get('help')
```

`apply(ctx)` はサービスを返し、`ctx.tools` が利用可能な場合にツールを登録します。ツールレジストリなしでも単独で利用できます。

| メソッド | 返却結果 |
| --- | --- |
| `doctor()` | Node・DSH バージョン（`ctx.get('dshVersion')` 次いで `process.env.DSH_VERSION` を参照）、11 個の `dsh-os` モジュールの状態、推奨コマンド。 |
| `firstRun()` | 各ステップにコマンドを添えた 5 段階のクイックスタート。 |
| `installPlan(modules)` | パッケージ名・製品名・サービス名から依存順に生成した `dsh plugin --profile web add ...` 手順。 |

## エージェントツール

| ツール | パラメータ | 返却内容 |
| --- | --- | --- |
| `help_doctor` | なし | 環境ヘルスレポート、不足モジュール、インストール提案（Node 条件を満たし不足ゼロの場合のみ `ok: true`）。 |
| `help_first_run` | なし | 5 段階の初回手順（Check 導入、実行ログ生成、差分比較、Allow/Act 導入、構成ダンプ）。 |
| `help_install_plan` | `modules: string[]` | 重複排除・依存順ソート済みコマンドと注記（`executes: false`；空配列は空計画を返し、未知の名前は `E_INVALID_ARGUMENT`）。 |

3 つのツールはすべて読み取り専用で、ロスレス JSON テキストを返します。`help_install_plan` は `Check` を先頭にし、`Allow` を `Act` より前に配置します。

## 責務境界

- **インストール非実行**：コマンド提案のみを出力し、プロセスを起動せず常に `executes: false` を返します。
- **ネットワーク非接続**：レジストリ・マーケットプレイス・更新確認へ一切通信しません。
- **ユーザーデータ非書き込み**：プロファイル・認証情報・セッション・ファイルに書き込まず、`ctx` と `DSH_VERSION` のみ参照します。
- **隠し状態なし**：呼び出しごとに現在のコンテキストから再計算します。

## テスト

```sh
cd packages/help
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルとプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
