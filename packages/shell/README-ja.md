# OS Shell · `dsh-os-shell`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けの任意 Web サイドバー UI シェル、ビュー登録表、およびオーナー専用 JSON HTTP ブリッジ（現在のリポジトリ版: `0.4.2`、npm 登録版: `0.4.1`。未公開のリポジトリ版は npm 最新版ではありません）。

**OS Shell はビルド工程なしで `ctx.osShell` ビュー登録表、手書き React クライアントバンドル（`ui/client.js`、`dsh.client.platform: "web"`）、およびオーナー専用 JSON HTTP ブリッジを提供します。** サイドバーの **OS** パネルに Approvals・Activity・Act・Snip・Check の 5 タブを集約します。

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-os-shell
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。クライアントの React はホストから提供されます。

## ホストサービス `ctx.osShell` とサイドバービュー

```js
const shell = ctx.get('osShell')
shell.registerView({ id: 'custom', title: 'Custom', component: 'CustomView' })
shell.listViews()
```

**OS** サイドバーパネルには 5 つのタブが含まれます。

- **Approvals**: `allow.requests` と連携し、保留中の承認リクエストを審査。
- **Activity**: Allow と Act の監査イベントストリームを統合表示。
- **Act**: 固定サブジェクト `ui:os-shell` として制御されたアクションを実行。
- **Snip**: クリップボード台帳エントリを検索。
- **Check**: 最新の診断チェック結果を確認。

## オーナー専用 HTTP ブリッジ

`ctx.webServer` 上に `cache-control: no-store` 付きのオーナー専用 JSON ルートを公開します。

- `GET /api/os-shell/snapshot`、`POST /api/os-shell/act/invoke`
- `GET /api/os-shell/snip/search`、`GET /api/os-shell/check/last`
- `GET /api/os-approvals`、`POST /api/os-approvals/:id/approve`、`POST /api/os-approvals/:id/deny`
- `GET /api/os-activity`

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `os_shell_views` | 登録済み OS Shell ビューを一覧表示 |
| `os_shell_open` | 指定ビューの表示を要求 |
| `os_shell_close` | 指定ビューの終了を要求 |

## セキュリティと制限事項

- インメモリのみで動作し、権限の自動発行や自動承認は一切行いません。
- Approvals は人間による `by` 識別子を必須とし、`agent:`、`session:`、`tool:`、`plugin:`、`ui:` 接頭辞および自己承認を拒否します。
- UI からの Act 呼び出しは固定サブジェクト `ui:os-shell` で実行され、既存の認可ゲートに従います。

## テストとライセンス

```sh
cd packages/shell
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
