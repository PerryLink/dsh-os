# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けのローカル優先・検索可能クリップボード台帳（`clipboard://<id>` ハンドル、シークレット伏字、任意の OS 取得対応。現在のリポジトリ版: `0.4.1`、npm 登録版: `0.4.0`。未公開のリポジトリ版は npm 最新版ではありません）。

**Snip は `ctx.snip` と 9 つの `snip_*` ツールで検索可能なローカルクリップボード履歴を管理し、既定で OS 取得を無効・シークレット伏字（`[redacted:<reason>]`）を有効にし、全エントリに `tainted: true` と `taintSource: "clipboard"` を付与します。**

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。

## ホストサービス `ctx.snip` と設定

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- 検索は `clipboard://<id>` ハンドル付きの標準 `os.result/v1` エンベロープを返します。
- 既定では `ttlMs`（24 時間）、`maxEntries`（200 件）、`maxBytes`（64 KiB）で保持し、`stateFile` はパーミッション `0600` で平文 JSON をアトミック保存します。

## 任意の OS 取得とテイントトークン

- **OS クリップボード取得**: `capture.enabled` は既定 `false` です。有効化すると Windows WinRT/`Get-Clipboard`、macOS `pbpaste`、Linux `wl-paste`/`xclip` を使用します。
- **汚染隔離**: 全エントリに `tainted: true` と `taintSource: "clipboard"` が付きます。`snip_get` はプロセス内 256 ビット `taintToken`（有効期間 `taintTtlMs` 既定 15 分、上限 `taintMaxTokens`、`stateFile` へは非永続）を発行し、`verifyTaintToken` で検証できます。

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `snip_add` | クリップボードエントリを手動追加 |
| `snip_capture` | OS クリップボードを 1 回取得（取得有効時） |
| `snip_watch_start` | OS クリップボードのポーリング監視を開始 |
| `snip_watch_stop` | ポーリング監視を停止 |
| `snip_search` | `os.result/v1` エンベロープで履歴を検索 |
| `snip_get` | ハンドルから本文を取得しプロセス内 `taintToken` を発行 |
| `snip_list` | 最近のクリップボードエントリ一覧を表示 |
| `snip_forget` | 指定エントリを削除 |
| `snip_clear` | クリップボード台帳を全消去 |

## セキュリティと制限事項

- `excludeSecrets: true` はシークレット風の文字列をベストエフォートで `[redacted:<reason>]` に置換しますが、認証情報ストアの代替にはなりません。
- `taintToken` はメモリ内のみで `taintTtlMs` の間有効であり再起動で失効します。`stateFile` を指定した場合、保存形式は `0600` の平文 JSON です。

## テストとライセンス

```sh
cd packages/snip
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
