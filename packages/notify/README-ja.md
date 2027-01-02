# Notify · `dsh-buzz`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向け通知チャネルレジストリとローカル配信台帳（リポジトリ現在版：`0.1.1`、npm 登録版：`0.1.0`；未公開版は npm 最新版ではありません）。

**ルーティングとローカル台帳のみを提供し、実チャネルは未実装・プロセス外送信なしです。** `ctx.notify` は登録済みチャネルを管理し `send()` をルーティングして各試行を記録します（Ring のエスカレーション連携にも対応）。npm 上の `dsh-notify` は別プロジェクトが使用中のため、製品名 **Notify**、パッケージ名 `dsh-buzz` として公開されています。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティ製オープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-buzz
```

ランタイム依存ゼロ、純粋 ESM、Node.js 22.19+（または 24.9+）対応。

## ホストサービス `ctx.notify`

```js
ctx.notify.registerChannel({
  name: 'im',
  async send({ id, channel, title, body, priority }) {
    // 転送は外部アダプタが実装；本パッケージは実チャネルを同梱しません
  },
})

await ctx.notify.send({
  channel: 'im',
  title: 'Ring escalation t2',
  body: 'Approval case 4f2c is 10 minutes old.',
  priority: 'high',
  dedupeKey: 'ring:4f2c:t2',
})

ctx.notify.history(20) // 新しい順
ctx.notify.clear()
```

| メソッド | 目的 |
| --- | --- |
| `registerChannel({ name, send })` | アダプタを登録して `{ name }` を返却；重複名は `E_CONFLICT`。 |
| `channels()` | 登録順でチャネル名一覧を返却。 |
| `send({ channel, title, body?, priority?, dedupeKey? })` | 通知をルーティングし `{ delivery, deduped }` を返却；`priority` は `low`/`normal`/`high`/`urgent`（既定 `normal`）；未登録チャネルは台帳に書かず `E_UNAVAILABLE`。 |
| `history(limit = 50)` | 新しい順で配信記録を返却（1–1000 件）。 |
| `clear()` | 台帳と重複排除メモリを消去し `{ cleared }` を返却（登録チャネルは維持）。 |

各配信記録は `{ id, channel, ok, error, at }` として凍結保存されコピーを返します。**アダプタ失敗は例外送出せず台帳に記録**し、ルーティング/引数エラーのみ reject します。

## 重複排除とプラグイン設定

- **グローバル `dedupeKey` べき等性**：既定 5 分ウィンドウ内で全チャネル横断 1 回のみ配信し、再送時はアダプタを呼ばず元の `delivery` と `deduped: true` を返します。失敗試行もキーを消費し、`clear()` で初期化されます（プロセス内限定）。
- **プラグイン設定**：`dedupeWindowMs`（正のミリ秒）と `now`（テスト用クロック関数）。

## エージェントツール

| ツール | 引数 | 返却 |
| --- | --- | --- |
| `notify_send` | `channel`、`title`、任意 `body`、`priority`、`dedupeKey` | `{ delivery, deduped }` |
| `notify_channels` | なし | `{ channels }` |
| `notify_history` | 任意 `limit` | `{ history }` |

## エラーコード

| コード | 意味 |
| --- | --- |
| `E_UNAVAILABLE` | 指定チャネルが未登録 |
| `E_CONFLICT` | チャネル名が既に登録済み |
| `E_INVALID_ARGUMENT` | 設定・チャネル・件名・本文・優先度・キー・上限が不正 |

## 責務境界

- 純粋なルーターとローカル台帳：ネットワーク・永続化・テレメトリ・実チャネル同梱なし。台帳はローカル試行の証拠であり、外部到達を保証しません。

## テストとライセンス

```sh
cd packages/notify
node --test
```

ライセンス：MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルとプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
