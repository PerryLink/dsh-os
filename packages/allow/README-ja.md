# Allow · `dsh-allow`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの取り消し可能な権限付与（Grant）と監査対応権限センター（リポジトリ現在バージョン：`0.4.1`、npm 登録済みバージョン：`0.4.0`。未公開バージョンを npm 最新版とは主張しません）。

`dsh-allow` はホスト接続点 `ctx.allow` とモデル用ツール（`request`/`wait`/`list`/`check`）を提供します。既定ではメモリ保持で、任意で `fsync` 付きのアトミック JSON 永続化に対応します。承認は 2 段階プロトコルであり、モデルは保留中 `Request` のみ作成でき、人間のみが `approve`/`deny` で決定し、承認と同時に使用回数予算（既定 1 回、実行前にアトミック消費）付きの `Grant` を生成します。

> **制御面はサンドボックスではありません。ターン外（out-of-turn）認可は Grant が担います。** 同一プロセス内コードによる迂回は防げず、DSH の承認プロンプトや OS サンドボックスを置き換えるものではありません。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness はそれぞれの所有者の商標です。本パッケージは独立したコミュニティオープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-allow
```

ランタイム依存ゼロ、ビルド手順不要、Node.js 22+ 対応です。

## ホスト接続とサービス API

```js
import { apply } from 'dsh-allow'

const service = apply(ctx, {
  stateFile: '/path/to/allow-state.json',
  exposeAdminTools: false,
})
const allow = ctx.get('allow')
```

| メソッド | 結果 |
| --- | --- |
| `request({ subject, capability, scope = '*', ttlMs?, maxUses? = 1, reason? })` | 保留中 `Request`（`maxUses` は `1..100`、特権フィールドは `E_PRIVILEGED`） |
| `approve({ id, by, scope?, maxUses? = 1 })` | `requestHash` に紐づく `{ request, grant }` を単一保存（スコープ・予算の縮小のみ可） |
| `deny({ id, by, reason })` | `{ request }`（終端・冪等） |
| `requests({ status?, subject? })` | `status`/`subject` で絞り込んだ `Request[]` |
| `wait(id, { timeoutMs?, subject? })` | `Request` をポーリング（既定 5 秒、上限 25 秒） |
| `issue({ subject, capability, scope = '*', ttlMs?, maxUses?, approver = 'user', evidence? })` | 従来の管理パスによる直接発行 |
| `check({ subject, capability, scope })` | `{ allowed, grant?, reason, remainingUses }`（許可時に 1 回消費） |
| `revoke(id, { subject }?)` | `Grant` を取り消し（冪等） |
| `list(filter?)` | 絞り込んだ `Grant[]` |
| `audit(limit = 100)` / `auditStats()` | 監査イベント（check 最大 200 件、全体 2000 件保持）と累計統計 |

スコープは `*`、前方一致ワイルドカード（`repo:*`）、完全一致（`repo:src`）、配列に対応します。Grant TTL は既定 24 時間（最大 30 日）、Request TTL は既定 10 分（最大 30 分）です。

## エージェントツール

既定公開ツール：`allow_check`, `allow_request`, `allow_wait`, `allow_requests`（モデルは自己承認や発行不可）。人間向けクライアントが明示的に `exposeAdminTools: true` を設定した場合のみ `allow_issue`, `allow_approve`, `allow_deny`, `allow_revoke`, `allow_list` を追加登録します。

- `allow_check` — `subject`/`capability`/`scope` を検証し 1 回消費して `remainingUses` を返します。
- `allow_request` — 保留中 `Request` を作成します（`maxUses` 既定 1、上限 100）。
- `allow_wait` — 1 件のリクエスト状態をポーリングします（既定 5 秒、上限 25 秒）。
- `allow_requests` — 指定 `subject` の保留中リクエストのみ一覧表示します。

## 永続化

既定はメモリのみ。`config.stateFile` を指定すると `0600` 一時ファイル + `fsync` + アトミック `rename` で永続化します（スキーマバージョン `2`、`dsh-os approvals` CLI と互換）。破損・読込不可時はフェイルクローズで `E_STATE` を投げます。

```sh
dsh-os approvals list --state /path/to/allow-state.json
dsh-os approvals approve req_... --by alice --state /path/to/allow-state.json
dsh-os approvals deny req_... --reason "not now" --state /path/to/allow-state.json
```

## セキュリティモデル

- **フェイルクローズ**：未知・範囲外・期限切れ・取消済・消費済・破損状態は許可しません。書込失敗時はメモリ側をロールバックします。
- **モデル自己承認禁止**：既定ツールに承認・発行機能はなく、`allow_request` は特権フィールドを拒否します。
- **ハッシュ拘束とアトミック消費**：`approve` は `requestHash` を検証し、既定 1 回予算でリプレイを防ぎます。
- **拒否優先・秘密情報非保存**：DSH の拒否ルールは上書きせず、`evidence` に認証情報を保存しないでください。

## テスト

```sh
cd packages/allow
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
