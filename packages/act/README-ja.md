# Act · `dsh-act`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの型付きアクションレジストリ兼エージェント用アクションバス（リポジトリ現在バージョン：`0.7.1`、npm 登録済みバージョン：`0.7.0`。未公開バージョンを npm 最新版とは主張しません）。

`dsh-act` はリポジトリのタスクランナーではなく**アクションバス**です。プラグインが型付き `ActionDescriptor` を一度登録すれば、人間・エージェント・フロントエンドが単一のレジストリと単一の権限確認・プレビュー・取り消し（undo）パイプライン経由で同じアクションを呼び出せます。`echo` / `now` / `list` の互換性を保ちつつ、`fs.read` / `fs.write` / `fs.list` / `fs.undo`、汚染書き込み二重 Grant ゲート、および有界な `os.result/v1` エンベロープを提供します。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness はそれぞれの所有者の商標です。本パッケージは独立したコミュニティオープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-act
```

純粋な ESM、Node.js 22+ 対応、ランタイム依存ゼロ、ビルド手順不要です。

## 設定

プラグインのマウント時に任意の設定オブジェクトを渡せます：

```js
apply(ctx, {
  workdir: '/home/me/project', // 許可ルート（絶対パス）、既定は process.cwd()
  maxReadBytes: 256 * 1024,    // 既定 256 KiB
  maxWriteBytes: 1024 * 1024,  // 既定 1 MiB
})
```

`workdir` はマウント時に `realpath` で正規化され、既存のディレクトリである必要があります。すべてのファイルシステムアクションはこのツリー内に制限されます。

## 組み込みアクション

| id | リスク | 引数 | 結果 |
| --- | --- | --- | --- |
| `echo` | read | `{ text }` | `{ text }` |
| `now` | read | `{}` | `{ now }` — ISO 8601 |
| `list` | read | `{ query? }` | `{ actions }` — id, title, risk, description? |
| `fs.read` | read | `{ path, maxBytes? }` | `{ path, size, text }` |
| `fs.write` | write | `{ path, text, create? }` | `{ path, bytes, undoToken }` |
| `fs.list` | read | `{ path, recursive?, limit? }` | `{ entries: [{ path, type, size }] }` |
| `fs.undo` | write | `{ undoToken }` | `{ path, restored, bytes }` |

- `fs.read` は `maxReadBytes`（既定 256 KiB）で出力を制限します。呼び出しごとの `maxBytes` は上限を下げることのみ可能です。
- `fs.write` は同一ディレクトリの一時ファイルへ書き込み後アトミックにリネームします。`maxWriteBytes` 超過時は `E_TOO_LARGE` を返し、汚染呼び出しでは `:tainted` Grant も必要です。
- `fs.list` は絶対パスを返します（`limit` 既定 200、最大 1000）。`recursive: true` は実ディレクトリのみを辿り、シンボリックリンクは追跡しません。
- `act_list` は各アクションの `risk` を返し、事前に Grant 要否を判別できます。

## パス安全性

すべての `path` 引数は以下をすべて満たす必要があります：

1. 絶対パスであること（相対パスは `E_PATH`）。
2. NUL バイトおよび `..` セグメントを含まないこと。
3. `realpath` 正規化後に `workdir` 配下に収まること（新規ファイルは最も深い既存親ディレクトリを正規化）。
4. `workdir` 外へ脱出するシンボリックリンクや親リンクは `E_PATH_OUTSIDE` で拒否されます。

これは OS サンドボックスではなくパス閉じ込めです。`Act` 経由の呼び出しは検証されますが、同一プロセス内の他プラグインによる直接の `node:fs` 呼び出しは防げません。

## 権限付与（Grants）

`read` アクションは直接実行されます。`write` および `danger` アクションは先に任意の `Allow` サービスへ照会します：

```js
const allow = ctx.get('allow')
const decision = await allow.check({
  subject: meta?.subject ?? meta?.sessionId,
  capability: 'act:invoke:fs.write',
})
```

`Allow` 不在・例外・非許可・`subject` 欠如の場合、`invoke()` はフェイルクローズで `grant_required` を返し実行しません。`Allow` が `request` を持つ場合は `allow_request` ヒントが付与されます。

## 汚染書き込み（Tainted writes）

呼び出し元またはホストが `meta.tainted === true` または非空の `meta.taintToken` を設定すると、`invoke()` は順に 2 回の Grant 検査を行います：

```js
await allow.check({ subject, capability: 'act:invoke:fs.write' })
await allow.check({ subject, capability: 'act:invoke:fs.write:tainted' })
```

いずれかが不足すると不足 `capability` 付きで `grant_required` を返します（汚染拒否には `tainted: true` と `allow_request` ヒントを付与）。`preview: true` は Grant 検査前に実行され、ディスクへ書き込みません。

## プレビュー（Preview）

Grant 取得やディスク書き込み前に行単位の差分をプレビューできます：

```js
await act.invoke('fs.write', { path: file, text: next }, { preview: true })
await act_invoke({ id: 'fs.write', args: { path: file, text: next }, preview: true })
```

プレビューはパス・本文・サイズ上限を検証して差分を返すだけで、作成・書き込み・リネームは行いません。

## 取り消し（Undo）

成功した `fs.write` は使い切りの `undoToken` を返します：

```js
const { result } = await act.invoke('fs.write', { path: file, text: 'next' }, { subject })
await act.invoke('fs.undo', { undoToken: result.undoToken })
```

- 既存ファイルはアトミックに復元され、新規ファイルは削除されます。
- トークンはランダム UUID（有効期限 5 分、メモリ保持のみ、上限 16 件 / 1 件 1 MiB）。
- 復元前にパスとハッシュを再検証し、外部変更があれば `E_UNDO_STALE` で中止します。

## サービス API

プラグインは `ctx.act` を公開します：

```js
const act = ctx.get('act')
const dispose = act.register({
  id: 'workspace.open',
  title: 'Open workspace file',
  risk: 'write',
  async execute(args, meta) {
    return { opened: args.path, session: meta?.sessionId }
  },
})
```

主なエラーコード：`E_INVALID_ARGUMENT`, `E_PATH`, `E_PATH_OUTSIDE`, `E_TOO_LARGE`, `E_NOT_FILE`, `E_NOT_DIR`, `E_NOT_FOUND`, `E_UNDO_TOKEN`, `E_UNDO_STALE`, `E_WORKDIR`。

## エージェントツール

- `act_list` — 読み取り専用。任意引数 `query` を受け取り、`os.result/v1` エンベロープと互換の `actions` 配列を返します。
- `act_invoke` — 必須 `id`、任意 `args`, `preview`, `tainted`, `taintToken`。非読み取りアクションは上記の Allow 検査を通過します。

## テスト

```sh
cd packages/act
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
