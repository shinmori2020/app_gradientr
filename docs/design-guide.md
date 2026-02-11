# ミニマルUIデザインガイドライン（Gradientr）

Swatchrと統一感のあるシンプル・ミニマルなUIを適用するためのルール。

---

## 1. デザイン原則

### コンテンツファースト

プレビューエリアを最も目立たせる。グラデーション自体が主役であり、UIは脇役に徹する。

### 引き算のデザイン

装飾は最小限。グラデーションの色が映えるよう、UI自体は無彩色で構成する。

### Swatchrとの一貫性

カラーシステム、フォントサイズ、スペーシング、カードスタイルはSwatchrと完全に統一する。

---

## 2. カラーシステム

### ベースカラー（Swatchr共通）

| 役割 | Tailwindクラス | 用途 |
| --- | --- | --- |
| 背景 | bg-gray-50 | ページ全体の背景 |
| カード背景 | bg-white | カード、入力エリア |
| 枠線 | border-gray-200 | カード、セクション区切り |
| テキスト（主） | text-gray-800 | 見出し、重要テキスト |
| テキスト（副） | text-gray-500 | ラベル、補足テキスト |
| テキスト（薄） | text-gray-400 | プレースホルダー |
| ホバー | hover:bg-gray-100 | インタラクティブ要素 |

### アクセントカラー

| 役割 | Tailwindクラス | 用途 |
| --- | --- | --- |
| 成功 | text-green-600 | コピー完了 |
| エラー | text-red-500 | バリデーションエラー |
| アクティブ状態 | bg-gray-800 text-white | 選択中のタブ、方向ボタン |
| 非アクティブ状態 | bg-gray-100 text-gray-600 | 未選択のタブ、方向ボタン |
| スライダー | accent-gray-800 | range input のつまみ色 |

---

## 3. タイポグラフィ（Swatchr共通）

| 用途 | Tailwindクラス |
| --- | --- |
| ページタイトル | text-lg font-semibold |
| セクション見出し | text-base font-medium |
| 本文・ラベル | text-sm |
| 補足・コード | text-xs |

フォントはシステムフォント（font-sans）。text-xl以上は使わない。

---

## 4. スペーシング（Swatchr共通）

| 用途 | Tailwind |
| --- | --- |
| コンポーネント内微小余白 | p-2, gap-2 |
| コンポーネント内標準余白 | p-3, gap-3, p-4, gap-4 |
| セクション間 | space-y-6, gap-6 |
| 大きなセクション間 | space-y-8, gap-8 |
| ページ左右 | px-6 |
| ページ上下 | py-8 |
| コンテンツ最大幅 | mx-auto max-w-4xl |

---

## 5. Gradientr固有のコンポーネントスタイル

### プレビューエリア

```jsx
<div
  className="h-48 w-full rounded-xl border border-gray-200 shadow-sm md:h-64"
  style={{ background: gradientCSS }}
/>
```

- 最も重要な要素なので、ページ上部に大きく配置
- 高さ: モバイル h-48（192px）/ PC h-64（256px）
- 角丸 `rounded-xl` でカードと統一
- グラデーション以外の装飾は付けない

### タブボタン（グラデーション種類切り替え）

```jsx
// アクティブ
<button className="rounded-full px-4 py-2 text-sm font-medium bg-gray-800 text-white transition-colors">

// 非アクティブ
<button className="rounded-full px-4 py-2 text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
```

### 方向ボタン（8方向プリセット）

```jsx
// アクティブ
<button className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-800 bg-gray-800 text-white text-sm transition-colors">

// 非アクティブ
<button className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 text-sm transition-colors hover:bg-gray-50">
```

- 正方形（w-10 h-10）でコンパクトに
- 矢印記号を中央寄せ

### スライダー（角度・位置）

```jsx
<input
  type="range"
  className="w-full accent-gray-800"
/>
```

- ネイティブの range input を使用
- `accent-gray-800` でつまみの色を統一
- 値の表示は右側に固定幅で配置

```jsx
<div className="flex items-center gap-4">
  <input type="range" className="w-full accent-gray-800" />
  <span className="w-12 text-right text-sm text-gray-600">135°</span>
</div>
```

### カラーストップ行

```jsx
<div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
  <input type="color" />   {/* カラーピッカー */}
  <input type="text" />    {/* HEX入力 */}
  <input type="range" />   {/* 位置スライダー */}
  <span>50%</span>          {/* 位置表示 */}
  <button>×</button>        {/* 削除 */}
</div>
```

- 1行に全要素を水平配置
- 各要素間は gap-3 で統一
- 削除ボタンは `×` のみ、テキストなし

### 色追加ボタン

```jsx
<button className="rounded-lg border border-dashed border-gray-300 px-4 py-2 text-sm text-gray-500 transition-colors hover:border-gray-400 hover:text-gray-700">
  + 色を追加
</button>
```

- 破線ボーダー（`border-dashed`）で「追加できる」ことを視覚的に示す
- 最大数に達したら非表示にする

### プリセットサムネイル

```jsx
<button className="group flex flex-col items-center gap-1">
  <div
    className="h-12 w-12 rounded-lg border border-gray-200 shadow-sm transition-transform group-hover:scale-110"
    style={{ background: '...' }}
  />
  <span className="text-xs text-gray-500">Sunset</span>
</button>
```

- 小さな正方形（w-12 h-12）にグラデーションを表示
- ホバーで拡大（`group-hover:scale-110`）
- 名前はサムネイル下に text-xs で控えめに

---

## 6. インタラクション

### ホバー

- 背景色変化のみ（`hover:bg-gray-50`, `hover:bg-gray-100`）
- プリセットサムネイルのみ拡大アニメーション許可
- 必ず `transition-colors` または `transition-transform` を付与

### フォーカス

- input要素: `focus:border-gray-400 focus:ring-1 focus:ring-gray-300`
- ボタン: `focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400`

### フィードバック

- コピー成功: ボタンテキストを「Copied!」に一時変更（1.5秒）
- 色追加: 即座にリストに行が追加される（アニメーションなし）
- プリセット適用: 即座にプレビューとすべての設定が更新される

---

## 7. レスポンシブ対応

### ブレークポイント

| 画面 | Tailwindプレフィックス | 幅 |
| --- | --- | --- |
| モバイル | デフォルト | 〜639px |
| タブレット | sm: | 640px〜 |
| PC | md: | 768px〜 |

### 具体的な対応

- プレビュー高さ: `h-48 md:h-64`
- ページ左右パディング: `px-4 md:px-6`
- 方向ボタン: `flex-wrap` でモバイルでも折り返し対応
- カラーストップ行: モバイルでも1行に収まるよう、HEX入力幅を `w-20` に制限

---

## 8. チェックリスト

- [ ] プレビューエリアがページ上部に大きく表示されている
- [ ] プレビューがリアルタイムで更新される
- [ ] ページ背景が bg-gray-50 になっている
- [ ] カードスタイルが Swatchr と統一されている
- [ ] フォントサイズが4種類以内に収まっている
- [ ] スライダーの accent が gray-800 になっている
- [ ] タブ・方向ボタンのアクティブ状態が明確に区別できる
- [ ] コピー機能にフィードバックがある
- [ ] 色の追加は最大5色、削除は最低2色が守られている
- [ ] モバイルで横スクロールが発生しない
