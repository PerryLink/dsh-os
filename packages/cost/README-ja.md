# Cost · `dsh-price`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの任意コストアダプタ：メーター参照、ローカル USD 予算台帳、実行前ゲート（リポジトリ現在バージョン：`0.1.1`、npm 登録済みバージョン：`0.1.0`。未公開バージョンを npm 最新版とは主張しません）。

**本モジュールはメーターではなくアダプタです。** サマリー取得には `dsh-cost-meter` を併用してください。`dsh-price`（製品名 **Cost**）はローカル USD 予算と実行前ゲートのみを担い、**トークン集計・課金計算・履歴保存・ネットワーク通信は行いません**。

> npm の `dsh-cost` は別プロジェクトのため、本モジュールは `dsh-price` として公開されています。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness はそれぞれの所有者の商標です。本パッケージは独立したコミュニティオープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-cost-meter
dsh plugin --profile web add dsh-price
```

ランタイム依存ゼロ、ビルド不要、Node.js 22.19+（または 24.9+）対応です。

## 役割の境界

| 機能 | `dsh-cost-meter` | Cost (`dsh-price`) |
| --- | --- | --- |
| トークン集計・価格計算・支出台帳 | あり | **なし** |
| 外部メーター参照 | — | あり（`ctx.costMeter` / `ctx.cost`） |
| ローカル USD 予算台帳 | 任意内蔵 | **あり**（`ctx.cost`） |
| 実行前予算ゲート（`E_LIMIT`） | — | **あり** |
| ネットワーク / テレメトリ | 各ポリシー | **なし** |

メーター未導入時でも `summary()` が未利用を返すだけで、予算台帳とゲートは動作します。

## ホストサービス `ctx.cost`

```js
const cost = ctx.get('cost')

await cost.summary()
cost.setBudget({ scope: 'session:42', limitUsd: 2, period: 'session' })
cost.listBudgets()
cost.check({ scope: 'session:42', estimatedUsd: 1.5 })
// 超過時 { allowed: false, code: 'E_LIMIT', ... }
```

- `summary()` は `ctx.costMeter` を優先参照し、`getState()` から `today`, `month`, `total`, `budgetUsed` を抽出します（例外は投げず `{ available: false, reason }` を返却）。
- 予算は `(scope, period)` 単位で管理（`scope` は完全一致または `global`/`*`、`period` は `session`/`day`/`month`/`total`）。`check()` は一致する全予算を厳密評価し超過時は `E_LIMIT`、不正引数は `E_INVALID_ARGUMENT`。
- 既定はメモリ保持。`{ stateFile }` 指定で JSON（バージョン `1`）をアトミック永続化し、破損時はマウント時に `E_STATE` でフェイルクローズします。

## エージェントツール

- `cost_summary` — 引数なし、`summary()` を返します。
- `cost_budget_set` — 必須 `limitUsd`、任意 `scope`, `period`。
- `cost_budget_check` — 必須 `estimatedUsd`、任意 `scope`, `spentUsd`, `period`（超過時 `{ allowed: false, code: 'E_LIMIT' }`）。

## テスト

```sh
cd packages/cost
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
