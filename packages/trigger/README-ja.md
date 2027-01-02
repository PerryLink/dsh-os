# Trigger · `dsh-trigger`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けのインメモリイベント・アクション連携ファブリック（重複排除・条件 DSL・クールダウン・`agent` / `fs` / `webhook` イベントソース対応。現在のリポジトリ版: `0.4.2`、npm 登録版: `0.4.1`。未公開のリポジトリ版は npm 最新版ではありません）。

**Trigger は `ctx.triggers` と 7 つの `trigger_*` ツールでイベントをアクションへルーティングし、重複排除付き at-least-once 配信、トリガ単位の `cooldownMs`、2 KiB 上限の伏字ペイロード射影、イベントソース由来の汚染伝播を提供します。**

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-trigger
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。

## ホストサービス `ctx.triggers` と実行セマンティクス

```js
const triggers = ctx.get('triggers')
triggers.register({
  id: 'on-error',
  event: 'agent/error',
  cooldownMs: 5000,
  when: { equals: ['level', 'fatal'] },
  action: 'notify',
})
```

- インメモリのみで動作し、重複排除付き at-least-once 配信、条件 DSL、トリガ単位の `cooldownMs` を備えます。
- `runs()` は 2 KiB 上限の伏字 `payload` 射影と表示用 `path` を保持します。

## 組み込みイベントソース

- **`agent`**: `session/event`、`agent/error`、`agent/status` を購読。
- **`fs`**: `ctx.fs.watch` による非再帰スナップショット差分（`debounceMs: 300`）。
- **`webhook`**: `ctx.webServer` 上に `POST /os-trigger/<token>` を公開。`allowNonLoopback: true` 未指定時はループバック限定、`maxBodyBytes: 262144`、`replayWindowMs: 300000`、`secretEnv` による HMAC ヘッダ `x-dsh-trigger-signature-256` 検証に対応。

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `trigger_register` | イベント条件・DSL・`cooldownMs` 付きでトリガを登録 |
| `trigger_list` | 登録済みトリガを一覧表示 |
| `trigger_fire` | イベントを手動発火（非汚染） |
| `trigger_runs` | 最近の実行履歴と 2 KiB 伏字ペイロード射影を確認 |
| `trigger_sources` | `agent` / `fs` / `webhook` イベントソースの状態を一覧表示 |
| `trigger_source_start` | 指定イベントソースを開始 |
| `trigger_source_stop` | 指定イベントソースを停止 |

## セキュリティと汚染伝播

- イベントソース駆動の実行行と保存ペイロード射影には `tainted: true` と `taintSource` が付与されます（手動 `trigger_fire` のみ非汚染）。
- `webhook` は既定でループバック限定であり、HMAC 署名検証と `replayWindowMs` によるリプレイ防止を備えます。

## テストとライセンス

```sh
cd packages/trigger
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
