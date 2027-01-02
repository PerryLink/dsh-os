# Seek · `dsh-seek`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けのクロスソース証拠検索および検証可能 `dsh://` 参照解決プロトコル（現在のリポジトリ版: `0.5.1`、npm 登録版: `0.5.0`。未公開のリポジトリ版は npm 最新版ではありません）。

**Seek は `ctx.evidence` と 4 つの `seek_*` ツールを通じて複数ソースの証拠を集約し、検証可能な `dsh://<source>/<id>` 参照を `os.result/v1` エンベロープで返します。** 統合された各ヒットには `tainted: true` と `taintSource` が付与され、`Promise.allSettled` による部分結果返却と任意の第 1 パーティプロバイダ自動検出に対応します。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-seek
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。

## ホストサービス `ctx.evidence`

```js
const evidence = ctx.get('evidence')

evidence.register({
  name: 'notes',
  async search(query, { limit, offset }) {
    return [{ ref: 'dsh://notes/42', title: 'Spec', snippet: '...', score: 0.9 }]
  },
  async resolve(ref) {
    return { ref, content: 'Full note text' }
  },
})

const page = await evidence.search('spec', { limit: 10, offset: 0, timeoutMs: 10000 })
const doc = await evidence.resolve('dsh://notes/42', { timeoutMs: 10000 })
```

- 標準の `os.result/v1` エンベロープを返します（`limit` デフォルト `10`、上限 `50`、`offset` および `timeoutMs` デフォルト `10000`）。
- `Promise.allSettled` で並行実行するため、一部プロバイダの失敗やタイムアウトでも部分結果を返却し、障害は `errors` に記録します。
- 統合ヒットにはすべて `tainted: true` と `taintSource` を付与します。参照形式は `dsh://<source>/<id>`（最大 512 文字）です。

## 組み込み第 1 パーティプロバイダ

`seek_register_defaults`（または自動検出）により 3 つの第 1 パーティプロバイダを任意連携できます。

- **`locator`**: `locator_find`（コンテンツモード）と `locator_resolve`（メタデータモード）を使用。fail-closed で `pathPrefix=<cwd>` を強制し、`cwd` 不在時は `E_UNAUTHORIZED` を返します。
- **`memento`**: `ctx.memory.query` を `scope: "user-global"` と `agentKey` のみで検索し、workspace スコープは一切参照しません。
- **`trace`**: `ctx.trace.search`/`list` でアクティブ台帳のみを検索し、`resolvable: true` および `tainted: true` を返します。

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `seek_search` | 登録済みプロバイダを横断検索し `os.result/v1` ページを返却 |
| `seek_resolve` | 単一の `dsh://<source>/<id>` 参照を詳細データへ解決 |
| `seek_providers` | 登録済みプロバイダと対応機能を一覧表示 |
| `seek_register_defaults` | 利用可能な第 1 パーティプロバイダ（`locator` / `memento` / `trace`）を自動検出・登録 |

## セキュリティと制限事項

- 統合ヒットはすべて非信頼データ（`tainted: true`、`taintSource`）としてマークされ、下流ポリシーで明示的に隔離できます。
- `locator` は作業ディレクトリ境界を fail-closed で強制し、`memento` は workspace メモリを横断しません。
- `timeoutMs` により各検索・解決の所要時間を制限し、低速プロバイダによる遅延を防ぎます。

## テストとライセンス

```sh
cd packages/seek
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
