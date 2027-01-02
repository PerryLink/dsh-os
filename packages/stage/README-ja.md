# Stage · `dsh-stage`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness 向けのディスプレイ・ウィンドウ・スペースのトポロジプロトコル（相対ゾーンレイアウト、取り消し可能な意図記録、任意の実験的ネイティブアダプタ対応。現在のリポジトリ版: `0.2.2`、npm 登録版: `0.2.1`。未公開のリポジトリ版は npm 最新版ではありません）。

**Stage は `ctx.stage` と 8 つの `stage_*` ツールでディスプレイとウィンドウのトポロジを管理し、`workArea` に対する `0..1` 相対ゾーン座標、`topologyHash` で検証される取り消し可能なレイアウト意図、既定 `mock` の任意ネイティブアダプタを提供します。**

**DeepSeek とは無関係です。** DeepSeek および DeepSeek Harness は各所有者の商標です。本パッケージは独立したコミュニティパッケージです。

## インストール

```sh
dsh plugin --profile web add dsh-stage
```

Pure ESM、ランタイム依存ゼロ、Node.js 22.19+（または 24.9+）。

## ホストサービス `ctx.stage` とゾーンレイアウト

```js
apply(ctx, { adapter: 'mock' }) // または 'macos' / 'windows'
const stage = ctx.get('stage')
```

- 各ディスプレイの `workArea` に対する `0..1` 相対ゾーン座標でレイアウトを定義し、解像度に依存しません。
- レイアウト適用ごとに取り消し可能な意図を記録し、`topologyHash` を検証します（不一致時は `stale_topology`）。

## 任意の実験的ネイティブアダプタ

- **`mock`**（既定）: 計画・テスト向けの決定論的インメモリアダプタ。
- **`macos`**: JXA/AX を使用し、アクセシビリティとオートメーション権限のみ必要（画面収録権限は不要）。
- **`windows`**: PowerShell `Add-Type` P/Invoke により PMv2 DPI と DWM 可視フレーム境界を算出。
- **Linux / Wayland**: 未対応。

## エージェントツール

| ツール | 用途 |
| --- | --- |
| `stage_topology` | 現在の計画トポロジ（ディスプレイ・ウィンドウ）を取得 |
| `stage_layout_set` | 名前付き相対ゾーンレイアウトを定義・更新 |
| `stage_layout_apply` | `topologyHash` 検証付きでレイアウトを適用し取り消し意図を記録 |
| `stage_layout_list` | 保存済みレイアウト一覧を表示 |
| `stage_undo` | 直前のレイアウト変更を取り消し |
| `stage_live_topology` | ネイティブアダプタ経由でリアルタイムのウィンドウ配置を観測 |
| `stage_live_move` | 観測済みの明示的なウィンドウ ID を移動 |
| `stage_live_resize` | 観測済みの明示的なウィンドウ ID のサイズを変更 |

## セキュリティと制限事項

- 観測済みの明示的なウィンドウ ID のみ受け付け（`all`・`*`・未観測 ID を拒否）、ウィンドウタイトルは一切読み取りません。
- ネイティブアダプタは `shell: false` で固定スクリプトのみ実行し、書き込み前読み取り検証（`expect`）とタイムアウト（macOS 5 秒 / Windows 8 秒）を強制します。

## テストとライセンス

```sh
cd packages/stage
node --test
```

ライセンス: MIT。

## DSH 互換性

- **DeepSeek Harness `0.4.0-rc.1`** に対応（Cordis 4.x ライフサイクルおよびプラグイン契約、`engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`）。
