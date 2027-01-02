# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 6 つのコア `dsh-os` モジュール（Act・Allow・Snip・Check・Kernel・Shell）を一括導入（リポジトリ現在版：`0.10.2`、npm 登録版：`0.10.1`；未公開版は npm 最新版ではありません）。

`dsh-os-kit` は業務コード・サービス・エージェントツールを持たない依存関係専用の Cordis メタバンドルです。`index.js` は空エントリのみ保持し、すべての機能は以下 6 つの独立モジュールが担います。

| モジュール | パッケージ | ホストサービス |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティ製オープンソースプロジェクトです。

## 6 モジュールを一括インストール

```sh
dsh plugin --profile web add dsh-os-kit
```

6 モジュールを依存関係で導入し、`cordis.patch.yml` の単一 `insert` でマウントします。キット自体は `config` を持たず、各モジュールの既定値を維持します。

## 個別にインストール

必要なモジュールだけ個別に導入することも可能です。

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## キットの削除

```sh
dsh plugin --profile web remove dsh-os-kit
```

個別インストール済みの直接依存モジュールには影響しません。キット経由のみで導入されたモジュールは併せて整理される場合があります。

## 依存関係の例外規定

`dsh-os` モジュール契約は通常のランタイム依存を禁じていますが、**Kit は明文化された例外**（マニフェストに `"kit": true`）です。ランタイムロジックを持たず、互換 SemVer 範囲の 6 依存（`dsh-act ^0.7.0`、`dsh-allow ^0.4.0`、`dsh-snip ^0.4.0`、`dsh-canary ^0.4.0`、`dsh-os-kernel ^0.6.0`、`dsh-os-shell ^0.4.0`）のみ宣言します。

## 動作要件

Node.js 22.19+（または 24.9+）および DSH `>=0.2.1-rc.2 <0.5.0-0`。

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルとプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
