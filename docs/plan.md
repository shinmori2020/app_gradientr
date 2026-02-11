# グラデーションジェネレーター「Gradientr」企画書

## 1. アプリ概要

| 項目 | 内容 |
| --- | --- |
| アプリ名 | Gradientr |
| 目的 | Web制作時にグラデーションを視覚的に作成し、CSSコードを即座に取得する |
| 対象ユーザー | 自分（Web制作者） |
| 技術 | React + Vite + Tailwind CSS |
| 外部API | 不要（すべてフロントエンドで完結） |
| デザイン | シンプル・ミニマル（Swatchrと統一） |

---

## 2. 機能一覧

### 2-1. グラデーション種類の選択

| 種類 | CSS関数 | 説明 |
| --- | --- | --- |
| リニア（線形） | `linear-gradient()` | 直線方向のグラデーション |
| ラジアル（放射状） | `radial-gradient()` | 中心から外側に広がるグラデーション |

### 2-2. カラーストップ（色の指定）

- 最低2色、最大5色まで追加可能
- 各色をカラーピッカーまたはHEX入力で指定
- 各色の位置（%）をスライダーで調整
- 色の追加・削除ボタン
- ドラッグで色の順序を入れ替え（v2検討、初期は上下ボタン）

### 2-3. 方向・角度の設定

**リニアグラデーション**
- プリセットボタン: → ↘ ↓ ↙ ← ↖ ↑ ↗（8方向）
- カスタム角度: スライダーで0°〜360°を指定

**ラジアルグラデーション**
- 形状選択: circle（円） / ellipse（楕円）
- 位置プリセット: center, top, bottom, left, right 等

### 2-4. リアルタイムプレビュー

- 設定を変更するたびにプレビューがリアルタイムで更新される
- プレビューエリアは大きめに表示（視認性重視）

### 2-5. CSSコード出力・コピー

- 生成されたCSSコードを表示
- ワンクリックでコピー
- 出力形式: `background: linear-gradient(...)` または `background: radial-gradient(...)`

### 2-6. プリセット

- よく使うグラデーションパターンをプリセットとして用意
- クリックで即座に適用・プレビュー

---

## 3. 画面構成

### メイン画面（1画面構成）

```
┌──────────────────────────────────────────────────┐
│  Gradientr                                       │
├──────────────────────────────────────────────────┤
│                                                  │
│  [ リニア | ラジアル ]  ← 種類切り替えタブ          │
│                                                  │
│  ┌──────────────────────────────────────────┐    │
│  │                                          │    │
│  │           プレビューエリア                  │    │
│  │          （グラデーション表示）              │    │
│  │                                          │    │
│  └──────────────────────────────────────────┘    │
│                                                  │
│  ▼ 方向・角度                                     │
│  [ → ] [ ↘ ] [ ↓ ] [ ↙ ] [ ← ] [ ↖ ] [ ↑ ] [ ↗ ]│
│  角度: [───●────────] 135°                        │
│                                                  │
│  ▼ カラーストップ                                  │
│  ┌─────────────────────────────────────┐         │
│  │ 🎨 #ff6b6b  [───●────────] 0%   [×]│         │
│  │ 🎨 #4ecdc4  [────────●───] 50%  [×]│         │
│  │ 🎨 #45b7d1  [────────────●] 100%[×]│         │
│  └─────────────────────────────────────┘         │
│  [ + 色を追加 ]                                   │
│                                                  │
│  ▼ CSSコード                                      │
│  ┌─────────────────────────────────────┐         │
│  │ background: linear-gradient(        │ [Copy]  │
│  │   135deg, #ff6b6b 0%, #4ecdc4 50%,  │         │
│  │   #45b7d1 100%);                    │         │
│  └─────────────────────────────────────┘         │
│                                                  │
│  ▼ プリセット                                     │
│  [ Sunset ] [ Ocean ] [ Forest ] [ Berry ] ...   │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## 4. 技術設計

### 4-1. プロジェクト構成

```
gradientr/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppLayout.jsx           # レイアウト（Swatchrと共通）
│   │   ├── ui/
│   │   │   ├── CopyButton.jsx          # コピーボタン（Swatchrと共通）
│   │   │   ├── CodeBlock.jsx           # コード表示（Swatchrと共通）
│   │   │   └── Toast.jsx               # 通知（Swatchrと共通）
│   │   └── features/
│   │       ├── GradientPreview.jsx      # プレビュー表示
│   │       ├── GradientTypeSelector.jsx # リニア/ラジアル切り替え
│   │       ├── DirectionPicker.jsx      # 方向・角度選択
│   │       ├── ColorStopList.jsx        # カラーストップ一覧
│   │       ├── ColorStopItem.jsx        # 個別カラーストップ
│   │       └── PresetList.jsx           # プリセット一覧
│   ├── hooks/
│   │   └── useClipboard.js             # クリップボード（Swatchrと共通）
│   ├── utils/
│   │   └── gradientGenerator.js         # CSSグラデーション文字列生成
│   ├── constants/
│   │   ├── directions.js                # 方向プリセット定義
│   │   └── presets.js                   # グラデーションプリセット定義
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── docs/
│   └── plan.md
├── .cursorrules
├── package.json
├── vite.config.js
└── README.md
```

### 4-2. 状態管理（App.jsx）

```jsx
const [gradientType, setGradientType] = useState('linear');  // 'linear' | 'radial'
const [angle, setAngle] = useState(135);                      // 0〜360
const [radialShape, setRadialShape] = useState('circle');     // 'circle' | 'ellipse'
const [radialPosition, setRadialPosition] = useState('center');
const [colorStops, setColorStops] = useState([
  { id: 1, color: '#ff6b6b', position: 0 },
  { id: 2, color: '#4ecdc4', position: 50 },
  { id: 3, color: '#45b7d1', position: 100 },
]);
```

### 4-3. CSS生成ロジック（gradientGenerator.js）

```jsx
/**
 * グラデーションのCSS文字列を生成する
 * @param {Object} config - グラデーション設定
 * @param {'linear'|'radial'} config.type - グラデーション種類
 * @param {number} config.angle - 角度（リニアのみ）
 * @param {string} config.radialShape - 形状（ラジアルのみ）
 * @param {string} config.radialPosition - 位置（ラジアルのみ）
 * @param {Array} config.colorStops - カラーストップ配列
 * @returns {string} CSS文字列
 */
export const generateGradientCSS = (config) => {
  const stops = config.colorStops
    .map(stop => `${stop.color} ${stop.position}%`)
    .join(', ');

  if (config.type === 'linear') {
    return `linear-gradient(${config.angle}deg, ${stops})`;
  }

  return `radial-gradient(${config.radialShape} at ${config.radialPosition}, ${stops})`;
};
```

### 4-4. 方向プリセット定義（directions.js）

```jsx
export const DIRECTION_PRESETS = [
  { label: '→', angle: 90 },
  { label: '↘', angle: 135 },
  { label: '↓', angle: 180 },
  { label: '↙', angle: 225 },
  { label: '←', angle: 270 },
  { label: '↖', angle: 315 },
  { label: '↑', angle: 0 },
  { label: '↗', angle: 45 },
];
```

### 4-5. プリセット定義（presets.js）

```jsx
export const GRADIENT_PRESETS = [
  {
    name: 'Sunset',
    type: 'linear',
    angle: 135,
    colorStops: [
      { color: '#ff6b6b', position: 0 },
      { color: '#ffa07a', position: 50 },
      { color: '#ffd700', position: 100 },
    ],
  },
  {
    name: 'Ocean',
    type: 'linear',
    angle: 135,
    colorStops: [
      { color: '#667eea', position: 0 },
      { color: '#764ba2', position: 100 },
    ],
  },
  {
    name: 'Forest',
    type: 'linear',
    angle: 135,
    colorStops: [
      { color: '#134e5e', position: 0 },
      { color: '#71b280', position: 100 },
    ],
  },
  {
    name: 'Berry',
    type: 'linear',
    angle: 135,
    colorStops: [
      { color: '#8e2de2', position: 0 },
      { color: '#4a00e0', position: 100 },
    ],
  },
  {
    name: 'Peach',
    type: 'linear',
    angle: 135,
    colorStops: [
      { color: '#ffecd2', position: 0 },
      { color: '#fcb69f', position: 100 },
    ],
  },
  {
    name: 'Mint',
    type: 'linear',
    angle: 135,
    colorStops: [
      { color: '#a8edea', position: 0 },
      { color: '#fed6e3', position: 100 },
    ],
  },
];
```

---

## 5. Swatchrから流用できるもの

| コンポーネント/ファイル | 流用方法 |
| --- | --- |
| AppLayout.jsx | そのままコピー |
| CopyButton.jsx | そのままコピー |
| CodeBlock.jsx | そのままコピー |
| Toast.jsx | そのままコピー |
| useClipboard.js | そのままコピー |
| .cursorrules | そのままコピー |
| index.css（Tailwind設定） | そのままコピー |

---

## 6. 開発ステップ

### Step 1: プロジェクトセットアップ

- Vite + React + Tailwind CSS の環境構築
- Swatchrから共通コンポーネントをコピー

### Step 2: 定数・ユーティリティ

- 方向プリセット定義
- グラデーションプリセット定義
- CSS生成関数の実装

### Step 3: UIコンポーネント

- グラデーション種類セレクター（リニア/ラジアル）
- 方向ピッカー（プリセットボタン + 角度スライダー）
- カラーストップリスト（色・位置の設定、追加・削除）
- プレビューエリア
- CSSコード表示 + コピー

### Step 4: プリセット機能

- プリセット一覧の表示
- クリックで設定を一括適用

### Step 5: 統合・調整

- 全体レイアウトの調整
- レスポンシブ対応
- 動作確認・デザイン微調整

---

## 7. 将来の拡張案（v2以降）

- カラーストップのドラッグ並べ替え
- conic-gradient（円錐グラデーション）対応
- グラデーションの保存・履歴機能（localStorage）
- 背景プレビュー（テキスト、ボタン、カード等に適用した状態）
- グラデーションの画像書き出し（PNG）
- Swatchrとの連携（パレットの色をグラデーションに適用）
