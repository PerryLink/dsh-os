# Trace · `dsh-record`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの監査可能なインメモリ長期記憶ガバナンス（`dsh-memory-protocol/v1`、`trace/1`）。来歴追跡、信頼度ベース競合保護、機密伏字、`dsh://` 参照検証に対応（現在のリポジトリ版: `0.3.1`、npm 登録版: `0.3.0`。未公開のリポジトリ版は npm 最新版ではありません）。

**Trace は `ctx.trace` と 7 つの `trace_*` ツールにより長期記憶へガバナンスガードレールを追加します。来歴・`ttlMs` 期限・信頼度競合保護・本文なしトゥームストーンを備え、`dsh-memento` や `dsh-seek` と任意連携できます。**

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-record
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。

## ホストサービス `ctx.trace` とガバナンス規則

```js
apply(ctx, {
  verifyRefs: true,
  refVerifyMode: 'warn',
  verifyTimeoutMs: 10000,
})
const trace = ctx.get('trace')
```

- **来歴と期限**: `dsh-memory-protocol/v1`（`trace/1`）を実装し、来歴情報と `ttlMs` による自動失効を管理します。
- **競合保護と伏字**: 低信頼度の上書きは `trace_confidence_too_low` で拒否（明示的な `force: true` が必要）。`sensitivity: 'secret'` は `[redacted]` に伏字化され、`forget` は本文を含まないトゥームストーンを残します。エクスポートは `trace-export-v1` に準拠します。

## Memento ブリッジと `dsh://` 参照検証

- **読み取り専用 `dsh-memento` ブリッジ**: `importFromMemento`、`exportToMemento`、任意の `registerAdapter()` を提供します。
- **証拠参照の検証**: `dsh-seek` がマウントされている場合、`ctx.evidence.resolve` を通じて `dsh://` 参照を検証します（`verifyRefs`、`refVerifyMode`、`verifyTimeoutMs` 既定 `10000`）。

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `trace_remember` | 来歴・信頼度・機密区分付きで記憶を登録・更新 |
| `trace_search` | アクティブな記憶台帳を検索 |
| `trace_forget` | 記憶を忘却し本文なしトゥームストーンを記録 |
| `trace_list` | 現在の記憶エントリとガバナンス状態を一覧表示 |
| `trace_import_memento` | `dsh-memento` から記憶をインポート |
| `trace_export_memento` | `trace-export-v1` / Memento 形式でエクスポート |
| `trace_adapter_status` | Memento アダプタと参照検証の状態を確認 |

## セキュリティと制限事項

- インメモリ台帳のみで動作し、`sensitivity: 'secret'` エントリは参照・エクスポート時に `[redacted]` へ伏字化されます。
- `forget` は本文を完全に除去し不可逆なトゥームストーンを残すため、忘却済み内容の再浮上を防ぎます。

## テストとライセンス

```sh
cd packages/trace
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
