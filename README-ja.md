# dsh-os

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けの OS レベルプリミティブ**群：11 個のコアモジュール（Act、Allow、Snip、Check、Nest、Trigger、Seek、Trace、Stage、Ring、Root）、5 個のオプションモジュール（Help、Context、Cost、Backup、Notify）に加え、薄い契約層、オプションの UI シェル、カタログ CLI、依存関係のみの kit を提供します。

各モジュールは小さく独立しています：Host サービス 1 つ、エージェントツール ≤6 個、ランタイム依存ゼロ、独立した semver、モジュール間インポートなし。契約（`dsh-os-contract`）とオプションシェルのみが共有層であり、kit にはビジネスロジックを含みません。全 23 サブパッケージは **DeepSeek Harness `0.4.1-alpha.1`** に整合済みです（デフォルトの PTC `run_code` モードでの読み取り専用 `isConcurrencySafe` 並列実行と厳格な `output.schema` に対応しつつ、`0.4.0-rc.1` とも互換）。

<!-- automd:compat -->
> **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` 整合済み）· Node.js `^24.22.3 || >=26.13.1` · ライセンス `MIT` · 最終検証 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

> **DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。これらは MIT ライセンスで公開される独立したコミュニティパッケージです。

<p align="center">
  <img src="docs/assets/dsh-os-hero-en-light.webp" alt="dsh-os ヒーロー画像" width="720">
</p>

![dsh-os 構造フロー](docs/assets/dsh-os-flow-v5-light.svg)

![dsh-os デモ](docs/assets/dsh-os-demo.gif)

[![ターミナルカード：dsh-check が "Check REGRESSION" を出力し終了コード 1 で終了](docs/assets/check-demo.svg)](examples/os-kit/README.md)

**10 分で実行可能：** [`examples/os-kit`](examples/os-kit/README.md) には依存関係ゼロの 2 つのデモが含まれます——Allow + Act + Snip（拒否 → 30 分 Grant → 許可 → 取り消し → 拒否）および Check 回帰ゲート。`node examples/os-kit/demo.mjs` はインストールや公開なしで動作します（推奨 Node `^24.22.3 || >=26.13.1`）。

**ドキュメント：** [クイックスタート](docs/quickstart.md) ·
[AI ハンドブック](docs/ai-handbook.md) ·
[実モデル評価](docs/eval-real.md)（10 シナリオ、19/20） ·
[Web 承認ブリッジ](docs/presets/web-approval.md) ·
[アーキテクチャ 0.3](docs/architecture-0.3.md) ·
[AI 機能カード](docs/ai-capability-cards.md) ·
[検証計画](docs/validation/PLAN.md) ·
[検証状況](docs/validation/STATUS.md) ·
[ローカルスモーク（0.2.0）](docs/validation/SMOKE.md) ·
[レシピ](docs/recipes/)（CI ゲート、エージェント書き込み、クリップボード） ·
[トラブルシューティング](docs/troubleshooting.md)。

## パッケージ一覧

| 製品 | パッケージ名 | 状態 | 設計 / 説明 |
|---|---|---|---|
| **Act** | `dsh-act` | 0.7.0（ワンアプルーバル証明） | [design](docs/design/01-act.md) |
| **Allow** | `dsh-allow` | 0.4.0（ワンタイム Grant） | [design](docs/design/02-allow.md) |
| **Snip** | `dsh-snip` | 0.4.0（キャプチャ + テイント） | [design](docs/design/03-snip.md) |
| **Check** | `dsh-canary` | 0.4.0（ランナー + エンベロープ） | [design](docs/design/04-check.md) |
| **Nest** | `dsh-nest` | 0.1.0 MVP | [design](docs/design/05-nest.md) |
| **Trigger** | `dsh-trigger` | 0.4.0（ペイロード + テイント） | [design](docs/design/06-trigger.md) |
| **Seek** | `dsh-seek` | 0.5.0（トレース + テイント） | [design](docs/design/07-seek.md) |
| **Trace** | `dsh-record` | 0.3.0（memento + 参照検証） | [design](docs/design/08-trace.md) |
| **Stage** | `dsh-stage` | 0.2.0（macOS/Windows アダプタ） | [design](docs/design/09-stage.md) |
| **Ring** | `dsh-ring` | 0.4.0（Grant ゲート配信） | [design](docs/design/10-ring.md) |
| **Root** | `dsh-runtime-env` | 0.1.2 MVP | [design](docs/design/11-root.md) |
| **Help** | `dsh-help` | 0.1.0 オプション | インストール診断 / 初回実行 |
| **Context** | `dsh-scene` | 0.1.0 オプション | コンテキストプロバイダプロトコル |
| **Cost** | `dsh-price` | 0.1.0 オプション | `dsh-cost-meter` アダプタ |
| **Backup** | `dsh-timecapsule` | 0.2.0 オプション | 許可リストスナップショット / 復元計画 |
| **Notify** | `dsh-buzz` | 0.1.0 オプション | チャネル登録 / アテンションルーター |
| **Shell** | `dsh-os-shell` | 0.4.0 オプション | インジェクション耐性承認・活動パネル |
| **CLI** | `dsh-os-cli` | 0.2.0 ツール | `dsh-os list/doctor/install/approvals` |
| **Contract** | `dsh-os-contract` | 0.2.0 ライブラリ | result/error/handle プロトコル |
| **Kit** | `dsh-os-kit` | 0.10.0 メタバンドル | 最新 6 モジュールを一括導入 |
| **Kernel** | `dsh-os-kernel` | 0.6.0 コア | 簡潔なワンアプルーバルブリッジ |
| **MCP** | `dsh-os-mcp` | 0.2.0 ツール | 読み取り専用デフォルト + 書き込み承認経路 |
| **A2A** | `dsh-os-a2a` | 0.1.0 ツール | agent card + タスクプロトコル試作 |

**すべてのパッケージはスコープなし（unscoped）名です。** 裸名が取得済みまたは npm の類似名ルールに抵触する場合は近い裸名を使用しています：**Check → `dsh-canary`**、**Root → `dsh-runtime-env`**、**Trace → `dsh-record`**、**Context → `dsh-scene`**、**Cost → `dsh-price`**、**Backup → `dsh-timecapsule`**、**Notify → `dsh-buzz`**。製品名は Check/Root/Trace/Context/Cost/Backup/Notify のままです。

## インストール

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

## リポジトリ構成

```
packages/    各プリミティブごとの npm パッケージ
examples/    依存関係ゼロの実行可能デモ
docs/        設計メモと実装契約
scripts/     スキャフォールド、テスト、公開補助スクリプト
```

## 現在のステータス

全 23 パッケージが 0.1.x–0.4.x MVP を提供します：サービス、エージェントツール、テスト、バンドルマニフェスト（ライブラリ/CLI を含む）。0.2.0 で実アダプタを追加し、0.3.0 でカーネル + 権限リクエストフロー + Act ファイルシステムアクション + 人間による監督（Check ヘッドレスランナー、Snip クリップボード取得、Trigger agent/fs/webhook ソース、Seek locator/memento プロバイダ、Stage macOS/Windows ウィンドウ、Trace memento アダプタ、Ring webhook/ntfy/console チャネル、React シェル）を追加しました。0.4.0 では回数・予算制限付き Grant（Allow 0.4）、カーネル旧ツールブリッジ、MCP 書き込み承認、より安全な Check 実行、4 モジュール構成の `dsh-os-kit` 0.4 を追加しています。`node scripts/test-all.mjs` で 21 スイートを実行し、`npm run verify` で 4 ゲートのリリース検査を一括実行します。インストール可能項目と既知の制約は [0.4 リリースノート](docs/community/release-notes-0.4.md) を参照してください。

## 開発

```sh
node scripts/scaffold.mjs
node scripts/test-all.mjs
node scripts/publish.mjs act allow   # requires NPM_TOKEN
```

## CI とリリース

CI（`.github/workflows/ci.yml`）は npm キャッシュを有効化した Node 24 / 26 マトリクス上で、次の 4 ゲートを順に実行します：

```sh
node scripts/test-all.mjs
node scripts/conformance.mjs
node scripts/pack-smoke.mjs
node scripts/check-versions.mjs
```

- `pack-smoke` は各 `packages/*` で `npm pack --dry-run --json` を実行し、`package.json`、`index.js`、`cordis.patch.yml`、`README.md`、`LICENSE` のいずれかが欠けていれば失敗します。
- `check-versions` は無効な `version`、上限のない `engines.dsh`、npmjs 以外の `publishConfig.registry`、空でない `dependencies` を検出すると失敗します。

ローカルでは `npm run verify` でパッケージテストを含む同じ順序の検査を実行できます。

リリースは**自動公開されません**。`.github/workflows/release.yml` は `workflow_dispatch` 専用で、カンマ区切りの `package` 入力（例：`act,allow` または `dsh-act`）を受け取り、Node 24 上で同じゲートを実行した後、選択されたパッケージのみ `npm pack` して成果物としてアップロードします。公開はメンテナの手動手順であり、`NPM_TOKEN` シークレット（`dsh-*` のみ許可する細粒度トークン）、承認保護された環境、レビュー済み tarball への明示的な `npm publish` が必要です。ワークフロー自体が `npm publish` を実行することはありません。

## コミュニティ / 検証

- **提出パッケージ（準備済み・未送信）：** [awesome-dsh-plugin PR](docs/community/awesome-pr.md) —— 1 エントリのみ（`dsh-allow`）；[dsh-market 準備状況](docs/community/dsh-market.md) —— awesome マージ待ち。[launch.md](docs/community/launch.md) は履歴メモとして保持。
- **0.4 リリースノート：** [中文 / English](docs/community/release-notes-0.4.md)。
- **検証進捗：** [STATUS](docs/validation/STATUS.md) —— 2026-11-21 時点で **設計パートナー面談 0/10、外部アクティブ導入 0/3、Check POC 0/1**；メンテナスモークは [SMOKE.md](docs/validation/SMOKE.md) に別記。架空データなし。
- **公式 Discussions 紹介投稿：** **未投稿** —— ユーザー判断で中止。現在の有効経路は awesome → dsh-market のみ。
- **上流 RFC（提案・必須ではない）：** [`ctx.actions`](docs/rfcs/ctx-actions.md)、[`ctx.grant`](docs/rfcs/ctx-grant.md)、[`ctx.triggers`](docs/rfcs/ctx-triggers.md)。
- **テレメトリ：** [docs/telemetry.md](docs/telemetry.md) —— デフォルト無効；デフォルトランタイムにはテレメトリもネットワークコードも含みません。
- **コントリビュート：** [CONTRIBUTING.md](CONTRIBUTING.md)、[Issue テンプレート](.github/ISSUE_TEMPLATE/)、[Pull Request テンプレート](.github/PULL_REQUEST_TEMPLATE.md)。
- **DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。

## ライセンス

MIT。
