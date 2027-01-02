# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けのアップグレード回帰カナリア検出ツール（リポジトリ現在バージョン：`0.4.2`、npm 登録済みバージョン：`0.4.1`。未公開バージョンを npm 最新版とは主張しません）。

`dsh-canary`（製品名 **Check**）は**アップデート確認ツールではなくアップグレードカナリア**です。ベースラインと候補の 2 回の実行を `result`・`trajectory`・`cost`・`approvals` の 4 軸で比較し、実際の回帰時のみ CI を失敗させます。`check_compare` は `dsh.check.diff/v1` に有界 `os.result/v1` エンベロープを付加し、`dsh-check run` はタスクごとに `dsh --profile headless --json` を実行します（実ランナーには DSH checkout/CLI とモデルキーが必要、`check_run` は Allow Grant・予算・監査対象）。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness はそれぞれの所有者の商標です。本パッケージは独立したコミュニティオープンソースプロジェクトです。

## インストール

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Cordis プラグインとして導入：

```sh
dsh plugin --profile web add dsh-canary
```

Node.js 22.19+（または 24.9+）対応、ランタイム依存ゼロです。

## CLI とランナー（Runner）

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

終了コード：`0` は `pass`/`warning` または全タスク成功、`1` は `regression` またはタスク失敗、`2` は引数・入力エラー（`--dsh-bin` 欠如など）。

プログラムからの利用：

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

タイムアウトはランナーが制御します（`SIGINT` 後 5 秒猶予し `SIGKILL`）。stdout 上限 2 MiB、stderr 上限 64 KiB です。

## 安全既定値

- **Grant 優先**：`check_run` は `check:run`（または `act:invoke:check.run`）の Allow Grant を要求し、欠如時はフェイルクローズで `E_DENIED` を返します。
- **予算制限**：時間あたり `maxRunsPerHour`（既定 10）と、`costMeter` 設定時の `maxCostUsd`（既定 5）を強制します（超過時 `E_LIMIT`）。
- **環境変数と実行ファイル制限**：`PATH`, `HOME`, `DSH_*`, `NODE_*` のみ継承（`NODE_OPTIONS` やホスト API キーは除外）、`allowedDshBins` で `dshBin` を固定します。
- **監査**：`ctx.check.audit()` に最新 200 件のメタデータを記録し、プロンプト本文は記録しません。

## 差分ルールと JSON レポート

| 軸 | 変化 | 判定 |
| --- | --- | --- |
| result | 深い不一致またはタスク欠損 | **regression** |
| trajectory | `errors` 増加 | **regression** |
| trajectory | `steps` または `toolCalls` が **20% 超** 増加 | warning |
| cost | `usd` が **25% 超** 増加 | warning |
| approvals | `asked` または `rejected` 増加 | warning |

しきい値は厳密超過（ちょうど +20% / +25% は警告なし）。警告は終了コード `0`、非 flaky 回帰は終了コード `1`。`--json` は `dsh.check.diff/v1` を出力します。

## Cordis プラグインとエージェントツール

`cordis.patch.yml` でマウントされ `ctx.check`（`compare`, `run`, `audit`）を提供します：

- `check_compare` — `old`/`new` 実行結果と任意 `allowFlaky` を受け取り `dsh.check.diff/v1` と `os.result/v1` を返します。
- `check_run` — `dshBin` または注入 `runner` 設定時のみ登録され、Grant・予算・監査を強制します。

## テスト

```sh
cd packages/check
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`）。
