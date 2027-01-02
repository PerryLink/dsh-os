# Kernel · `dsh-os-kernel`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> `dsh-os` 向け薄型ケイパビリティカーネル：記述子プロトコル、レジストリ、レガシーツール橋渡し、6 つの `os_*` 動詞、Allow 認可橋渡し、コンテンツハッシュ汚染ゲート、任意べき等ログ（リポジトリ現在版：`0.6.2`、npm 登録版：`0.6.1`；未公開版は npm 最新版ではありません）。

`dsh-os-kernel` はルーティングとプロトコル層であり、OS 実装ではありません。クリップボード保存・ウィンドウ表示・チェック実行・業務ファイル書き込みは行わず、各モジュールは独立して導入・削除できます。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティ製オープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-os-kernel
```

ランタイム依存ゼロ、純粋 ESM、Node.js 22.19+（または 24.9+）対応。

## 提供機能

1. **記述子プロトコル**：`validateDescriptor()` / `normalizeDescriptor()` で能力記述子（`id`、`title`、`summary`、`whenToUse`、`whenNotToUse`、`inputSchema`、`risk`、`permissions`、`handler` 等）を検証・正規化します。
2. **レジストリ & `KernelService`**：`register` / `list` / `search` / `resolve` / `invoke`、遅延登録、衝突時の `E_CONFLICT`、9 種の `E_*` エラー正規化、`refreshLegacy({ scope })`、`stats()` を提供します。
3. **6 つのゲートウェイ動詞**：`os_find`（能力カード検索）、`os_do`（`os.result/v1` 実行）、`os_request`（`ctx.allow` へ `cap:<id>` または `cap:<id>:tainted` 申請）、`os_observe`（承認済み Grant の単回消費とキャッシュ）、`os_help`（手順とリスク提示）、`os_status`（状態と件数）。

## 権限橋渡しとコンテンツハッシュ汚染ゲート

- **Allow 権限橋渡し**：`cap:<descriptor.id>`（例：`cap:act.fs.write`）で `os_request` → `os_observe`（`subject + id + args フィンガープリント` で単回キャッシュ、生引数は非保存）→ `os_do` を接続します。
- **コンテンツハッシュ汚染ゲート**：`snip_get`・`seek_resolve`・`trigger_runs`・`taintToken` 付き応答のテキストを SHA-256 化（最大 256 件をメモリ保持、平文非ログ）。`act.fs.write` で一致テキストを書くには基本 Grant に加え `cap:act.fs.write:tainted` または 5 分有効・単回使用の `taintToken` が必要で、未達時は `E_DENIED`（`subcode: "grant_required"`）を返します。完全一致再利用のみ対象であり、サンドボックスの代替ではありません。

## べき等ログとゲートウェイ専用マウント

- **べき等ログ**：`os_do` はメモリで `idempotencyKey` を再利用し、`stateFile` 指定時はモード `0600` で最大 500 件の `{ argsHash, result }` を原子保存します（生引数は非保存、同キー異引数は `E_CONFLICT`）。
- **ゲートウェイ専用マウント**：スコープ付きマウント（agent preset または `agent.ctx`）で `gatewayOnly: true` を設定すると `ctx.tools.restrict` により `os_*` 以外を隠しつつ、グローバルビューから `legacy.<tool>` を列挙します（グローバルマウントはフェイルクローズ）。古いホスト向けには `legacyTools` を明示指定できます。

## マウントとレガシーツール橋渡し

```js
import { apply } from 'dsh-os-kernel'

const kernel = apply(ctx, {
  // stateFile: '/absolute/path/kernel-idempotency.json',
  // gatewayOnly: true,
  // legacyTools: [],
})
await kernel.refreshLegacy() // 任意：初回 os_find / os_status で遅延実行
```

`refreshLegacy({ scope })` は `os_*` を除外し、他ツールを `fromTool()` で `legacy.<tool>` として適応（記述子と別名は常に優先）、`os.result/v1` エンベロープへ正規化します。

## 責務境界

- **薄型カーネル**：業務モジュール・ネットワーク通信なし；任意の永続化は `stateFile` のみ。
- **モジュール独立性**：カーネルは他モジュールをインポートせず、各モジュールはカーネル不在でも動作します。
- **単独エンベロープ**：ランタイム依存ゼロ、`lib/envelope.js` で `os.result/v1` を内蔵。

## テスト

```sh
cd packages/kernel
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルとプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
