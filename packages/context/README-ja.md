# Context · `dsh-scene`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの読み取り専用コンテキストプロバイダプロトコル（リポジトリ現在バージョン：`0.1.2`、npm 登録済みバージョン：`0.1.1`。未公開バージョンを npm 最新版とは主張しません）。

`dsh-scene`（製品名 **Context**）は `ctx.context` プロバイダレジストリと並列スナップショット契約を提供します。各プロバイダは `app`・`window`・`selection`・`clipboard`・`files` の任意の部分集合を返し、`snapshot()` はプロバイダ名ごとにマージして障害を隔離します。**OS クリップボードは一切読み取りません**（クリップボード履歴は `dsh-snip` の役割）。

> npm の `dsh-context` は別プロジェクトのため、本モジュールは `dsh-scene` として公開されています。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness はそれぞれの所有者の商標です。本パッケージは独立したコミュニティオープンソースプロジェクトです。

## インストール

```sh
dsh plugin --profile web add dsh-scene
```

`cordis.patch.yml` でマウントされ `ctx.context` を提供します。Node.js 22.19+（または 24.9+）対応、ランタイム依存ゼロ、ビルド不要です。

## サービスとスナップショット

```js
const context = ctx.get('context')

context.registerProvider({
  name: 'editor',
  get: () => ({ app: { id: 'vscode' }, selection: { chars: 42 } }),
})

context.providers()
await context.snapshot()
await context.snapshot({ providers: ['editor'] })
context.unregisterProvider('editor')
```

- 選択された全プロバイダの `get()` を並列実行し、プロバイダ名でマージしてディープコピーします。
- 1 つのプロバイダが失敗しても全体は失敗せず、`errors` に `{ provider, code, message }` を記録します（`E_UNAVAILABLE`, `E_STATE`, `E_INVALID_ARGUMENT`）。
- 重複登録は `E_CONFLICT`、未登録名の指定は `E_NOT_FOUND` を投げます。

## プロバイダプロトコル（Provider protocol）

```js
{
  name: 'editor', // ^[a-z][a-z0-9_.-]{0,63}$
  async get() {
    return { app, window, selection, clipboard, files }
  },
}
```

`name` と `get` 関数が必須です。`get()` は引数なしで上記 5 フィールドの任意の部分集合を返します。本モジュールは OS 機能への直接アクセスを行いません。

## エージェントツール

| ツール | 引数 | 結果 |
| --- | --- | --- |
| `context_snapshot` | `providers`（任意配列） | `dsh.context.snapshot/v1` オブジェクト |
| `context_providers` | なし | `{ providers: [{ name, demo }] }` |
| `context_register_demo` | なし | `{ provider: 'demo', registered, demo: true, note }` |

`context_register_demo` は OS アクセスなしの合成 `demo` プロバイダを冪等に登録します。

## 対象範囲

- **含まれるもの**：プロバイダ登録・解除、並列スナップショット、障害隔離、フィールド検証、3 つのエージェントツール。
- **含まれないもの**：実際のアクティブアプリ検出、ウィンドウ列挙、選択テキスト取得、OS クリップボード参照、バックグラウンド監視、ネットワーク I/O。

## テスト

```sh
cd packages/context
node --test
```

## ライセンス

MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** 対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
