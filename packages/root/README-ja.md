# Root · `dsh-runtime-env`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの名前付き・説明可能な環境プロファイル台帳（現在のリポジトリ版: `0.1.3`、npm 登録版: `0.1.2`。未公開のリポジトリ版は npm 最新版ではありません）。

**Root は環境プロファイルの台帳兼インタープリタであり、`process.env` を読み書きしません。** `ctx.env` と 5 つの `root_*` ツールにより、継承・拒否ルール・キー単位の来歴を持つ名前付きプロファイルを記録し、プロセス・シェル・プロキシ・`.env` ファイルを変更せずに単一の有効ビューへ解決します。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-runtime-env
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。

## ホストサービス `ctx.env`

```js
const env = ctx.get('env')

env.set('base', {
  vars: { NODE_ENV: 'development' },
  secretRefs: { OPENAI_API_KEY: 'cred:openai' },
  proxy: { https: 'https://127.0.0.1:7890', noProxy: 'localhost,127.0.0.1' },
  pathPrepend: ['/opt/homebrew/bin'],
  inherit: null,
  deny: ['AWS_*'],
  trust: 'user',
  scope: 'user',
})

env.set('acme-dev', {
  inherit: 'base',
  vars: { NODE_ENV: 'test' },
  pathPrepend: ['./node_modules/.bin'],
  trust: 'workspace',
  scope: 'workspace',
})

env.resolve('acme-dev')
env.explain('acme-dev', 'NODE_ENV')
```

`set`、`get`、`list`、`remove`、`resolve(name, { layer }?)`、`explain(name, key)` を提供し、ディープコピーまたは構造化された来歴情報を返します。

## プロファイルスキーマと解決

- **検証**: 変数名は `^[A-Z_][A-Z0-9_]*$` に一致する必要があります。`vars` はシークレット風の値を検査し（該当時は `secret_in_vars` で失敗、代わりに `secretRefs` を使用）、`proxy` は埋め込みユーザー情報を禁止し、`deny` は大文字小文字を区別しないグロブ（`A-Z a-z 0-9 _ . * -`、最大 128 文字）に対応します。未知のフィールドは拒否されます。
- **継承と可視性上限**: `resolve()` は祖先から対象へ `vars`/`secretRefs`、`proxy`（フィールド単位）、`pathPrepend`（順序保持で重複排除）、`deny`（和集合を `denied` として除外）を統合します。`{ layer }` は `user < workspace < agent` を強制し、上限を超えると `layer_forbidden` で失敗します。`explain()` は拒否されたキーの値を露出しません。

## 永続化

```js
apply(ctx, { stateFile: '/home/me/.dsh/root/profiles.json' })
```

`stateFile` を指定すると、`set`/`remove` のたびに `{ "version": 1, "profiles": [...] }` をパーミッション `0600` でアトミック書き込みします（書き込み失敗時はメモリをロールバック）。破損した状態は `state_invalid` を送出します。

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `root_set` | プロファイルを作成または置換（常に `trust: agent`、`scope: agent` として保存） |
| `root_get` | 単一プロファイルを取得（未存在時は `profile_not_found`） |
| `root_list` | 全プロファイルを一覧表示 |
| `root_resolve` | `agent` 上限でプロファイルを解決（`layer` 引数なし） |
| `root_explain` | `agent` 上限で単一キーの出所・上書き・拒否理由を説明 |

## セキュリティと制限事項

- 環境変数注入、プロキシ設定、認証情報解決は行いません。`root_set` は `agent` を超える信頼レベルのプロファイルを作成できません。`vars` のシークレット検査はベストエフォートであり、認証情報ストアの代替にはなりません。

## テストとライセンス

```sh
cd packages/root
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
