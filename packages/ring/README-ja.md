# Ring · `dsh-ring`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向け承認 SLA・確認・エスカレーション・不変監査レシートモジュール（オプトインかつ Allow Grant 制御の webhook/ntfy 送信対応；リポジトリ現在版：`0.4.2`、npm 登録版：`0.4.1`；未公開版は npm 最新版ではありません）。

**Ring は承認 SLA 台帳であり、通知アプリでもリモート承認経路でもありません。** 既定は完全オフラインでチャネル無効・URL 未設定・ソケット非開放のままローカル不変レシートのみ記録します。`ack` は承認ではなく、`ring_notify` は通知のみで最終判断は Web/ホスト側承認口が行います。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティ製オープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-ring
```

ランタイム依存ゼロ、純粋 ESM、Node.js 22.19+（または 24.9+）対応。

## ホストサービス `ctx.ring`

```js
const kase = ctx.ring.raise({ source: 'approval', risk: 'write' })

// 1. ホスト側で外部送信 Grant を発行（Ring 自身は Grant を発行しません）
ctx.allow.issue({ subject: 'ring:service', capability: 'ring:notify', scope: '*' })

// 2. 明示的なチャネル設定（設定のみではネットワーク I/O なし）
ctx.ring.configureChannels({
  webhook: { url: 'https://hooks.example.com/ring', secret: process.env.RING_HMAC_SECRET },
  ntfy: { topic: 'ring-alerts', baseUrl: 'https://ntfy.sh', priority: 'high' },
})

await ctx.ring.tick(Date.now())
await ctx.ring.notify(kase.id, { channel: 'webhook', subject: 'ring:service' })
ctx.ring.ack(kase.id, { by: 'alice@example.com' })
ctx.ring.resolve(kase.id, { decision: 'allowed-once' })
const receipts = ctx.ring.receipts(kase.id)
```

`raise`・`configureChannels`・`channels`・`notify`・`tick`・`ack`・`escalate`・`resolve`・`list`・`get`・`receipts` を提供します。

## 通知チャネルと Grant ゲート付き外部送信

- **既定オフライン**：チャネルレジストリは空で開始し、プラグイン設定 `channels` または `configureChannels({ webhook?, ntfy?, console? })` で明示有効化します。`webhook` は HMAC `X-Ring-Signature: sha256=<hex>` と 5 秒タイムアウト対応、`ntfy` の既定先は `https://ntfy.sh`、`console` は標準出力のみ。ペイロードに理由・引数・パス・秘密鍵・承認コールバックは含めません。
- **Grant ゲート**：送信前に `ctx.get('allow').check({ subject, capability: 'ring:notify', scope: '*' })` を検査します。`requireGrant` の既定は `true`（`false` はテスト/移行専用）。自動 `tick()` はプラグイン設定 `subject` を用い、未認可時は送信せず `blocked` レシートを記録；`notify()` / `ring_notify` は `subject` 欠如で `E_INVALID_ARGUMENT`、Grant 欠如で `E_DENIED`（`subcode: 'grant_required'`）を返しレシートを書きません。

## SLA 状態遷移と不変レシート

- **既定スケジュール**：`t0 = 0 s (local)`、`t1 = 3 min (local)`、`t2 = 10 min (webhook)`、`t3 = 30 min (voice)`、60 分で期限切れ（`expired`）。`ack` 済みは自動昇格停止；期限切れは明示的 `escalate(id, { to })` のみ再開可能（判断は `late` 扱い）；各 `tick` は最高到達レベルの 1 件のみ追いつき昇格します。
- **不変レシート**：`kind` は `delivery`・`blocked`・`escalation`・`ack`・`decision`・`expiry` で安定 `dedupeKey`（`<caseId>:t<level>:<channel>`）を持ち、凍結追記保存のうえ防御的コピーを返します。

## エージェントツール

| ツール | 引数 |
| --- | --- |
| `ring_raise` | `source`、任意 `risk`、`ttlMs`、`escalationChain` |
| `ring_ack` | `id`、`by` |
| `ring_escalate` | `id`、任意 `to` |
| `ring_list` | 任意 `status` |
| `ring_receipts` | `id` |
| `ring_channels` | なし |
| `ring_notify` | `id`、任意 `channel`（主体は `exec.subject` のみ転送） |
| `ring_tick` | 任意 `at`（エポック ms） |

モデル向け `ring_resolve` は意図的に設けておらず、最終判断は人間/ホスト承認口のみが記録します。

## エラーコード

| コード | 意味 |
| --- | --- |
| `E_STATE` | 不正な状態遷移（終了/期限切れ案件への直接 `ack`/`resolve` 等） |
| `E_NOT_FOUND` | 未知の案件 `id` |
| `E_INPUT` | 引数・リスク・状態・時刻・昇格先・チャネル設定が不正 |
| `E_INVALID_ARGUMENT` | `requireGrant` 有効時に `subject` なしで `notify()`/`ring_notify` 呼び出し |
| `E_DENIED` | 有効な `ring:notify` Grant なし（`subcode: 'grant_required'`） |
| `E_TTL` / `E_CHAIN` | 不正な `ttlMs` または不正/重複エスカレーション鎖 |
| `E_UNAVAILABLE` | チャネル未設定・送信失敗・タイムアウト |

## 責務境界

- 永続化・テレメトリ・受信 Web サーバ・リモート承認・自動通信なし；送信タイムアウト既定 5 秒で失敗は承認判断になりません。

## テストとライセンス

```sh
cd packages/ring
node --test
```

ライセンス：MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルとプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
