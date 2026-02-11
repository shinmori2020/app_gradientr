# コーディング規約・スタイルガイド（Gradientr）

Gradientr開発で統一するコーディングルール。基本はSwatchrと共通。

---

## 1. ファイル・命名規則

### ファイル名

| 種類 | 命名規則 | 例 |
| --- | --- | --- |
| コンポーネント | PascalCase.jsx | `DirectionPicker.jsx`, `ColorStopItem.jsx` |
| カスタムフック | camelCase.js（use始まり） | `useClipboard.js` |
| ユーティリティ | camelCase.js | `gradientGenerator.js` |
| 定数ファイル | camelCase.js | `presets.js`, `directions.js` |

### 変数・関数名

| 種類 | 命名規則 | 例 |
| --- | --- | --- |
| コンポーネント | PascalCase | `ColorStopList`, `GradientPreview` |
| 関数 | camelCase（動詞始まり） | `generateGradientCSS()`, `handleAdd()` |
| 定数 | UPPER_SNAKE_CASE | `MAX_STOPS`, `DIRECTION_PRESETS` |
| boolean変数 | is/has/can始まり | `canRemove`, `isCopied` |
| イベントハンドラ | handle始まり | `handleAngleChange`, `handleRemove` |
| コールバックprops | on始まり | `onAngleChange`, `onUpdate`, `onSelect` |

---

## 2. コンポーネントの書き方

### 基本ルール

- 関数コンポーネント + アロー関数で統一
- default export を使用
- propsは分割代入で受け取る
- 1ファイル1コンポーネント

### コンポーネント内の記述順序

1. import文
2. 定数（コンポーネント外）
3. コンポーネント本体
   - state宣言（useState, useReducer）
   - 派生値（useMemo）
   - 副作用（useEffect）
   - イベントハンドラ（handleXxx）
   - JSX return
4. export

### import文の順序

```jsx
// 1. React / 外部ライブラリ
import { useState, useMemo } from 'react';

// 2. コンポーネント
import AppLayout from './components/layout/AppLayout';
import GradientPreview from './components/features/GradientPreview';
import CodeBlock from './components/ui/CodeBlock';

// 3. カスタムフック
import { useClipboard } from './hooks/useClipboard';

// 4. ユーティリティ / 定数
import { generateGradientCSS } from './utils/gradientGenerator';
import { DIRECTION_PRESETS } from './constants/directions';
import { GRADIENT_PRESETS } from './constants/presets';
```

---

## 3. ユーティリティ関数のルール

### 純粋関数を徹底する

```jsx
/**
 * グラデーションのCSS文字列を生成する
 * @param {Object} config - グラデーション設定
 * @param {'linear'|'radial'} config.type - グラデーション種類
 * @param {number} config.angle - 角度（リニアのみ、0〜360）
 * @param {string} config.radialShape - 形状（ラジアルのみ、'circle'|'ellipse'）
 * @param {string} config.radialPosition - 位置（ラジアルのみ）
 * @param {Array<{color: string, position: number}>} config.colorStops - カラーストップ配列
 * @returns {string} CSS gradient文字列
 */
export const generateGradientCSS = (config) => {
  // ...
};
```

### エラーハンドリング

```jsx
export const generateGradientCSS = (config) => {
  if (!config || !config.colorStops || config.colorStops.length < 2) {
    return 'linear-gradient(135deg, #cccccc 0%, #eeeeee 100%)';
  }

  const stops = config.colorStops
    .map(stop => `${stop.color} ${stop.position}%`)
    .join(', ');

  if (config.type === 'radial') {
    const shape = config.radialShape || 'circle';
    const position = config.radialPosition || 'center';
    return `radial-gradient(${shape} at ${position}, ${stops})`;
  }

  const angle = config.angle ?? 135;
  return `linear-gradient(${angle}deg, ${stops})`;
};
```

---

## 4. カラーストップ操作のパターン

### 追加

```jsx
const handleAdd = () => {
  if (colorStops.length >= MAX_STOPS) return;
  const newStop = {
    id: Date.now(),
    color: '#888888',
    position: 100,
  };
  onChange([...colorStops, newStop]);
};
```

### 削除

```jsx
const handleRemove = (id) => {
  if (colorStops.length <= MIN_STOPS) return;
  onChange(colorStops.filter((stop) => stop.id !== id));
};
```

### 部分更新

```jsx
const handleUpdate = (id, updates) => {
  onChange(
    colorStops.map((stop) =>
      stop.id === id ? { ...stop, ...updates } : stop
    )
  );
};
```

idには `Date.now()` を使い、配列のインデックスをkeyにしない。

---

## 5. Tailwind CSS の使い方

### クラス記述の順序

1. レイアウト（display, position, flex, grid）
2. サイズ（width, height, padding, margin）
3. 見た目（background, border, shadow, rounded）
4. テキスト（font, text, color）
5. アニメーション・トランジション
6. レスポンシブ・状態変化

### 条件付きクラス

```jsx
const tabClass = `
  rounded-full px-4 py-2 text-sm font-medium transition-colors
  ${isActive
    ? 'bg-gray-800 text-white'
    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
  }
`;
```

### インラインスタイルの使用

動的なグラデーション表示のみ許可する。

```jsx
// OK - 動的なグラデーション
<div style={{ background: gradientCSS }} />

// OK - 動的な色のプレビュー
<input type="color" value={stop.color} />

// NG - Tailwindで書けるもの
<div style={{ padding: '16px' }} />
```

---

## 6. 避けるべきパターン

### 不要な状態

```jsx
// Bad - gradientCSS は他のstateから計算できる
const [gradientCSS, setGradientCSS] = useState('');

// Good - useMemo で派生させる
const gradientCSS = useMemo(() => generateGradientCSS(config), [config]);
```

### 配列のインデックスをkeyにする

```jsx
// Bad
colorStops.map((stop, index) => <ColorStopItem key={index} ... />)

// Good - 一意のidを使う
colorStops.map((stop) => <ColorStopItem key={stop.id} ... />)
```

### propsのバケツリレー

最大2階層まで。App → ColorStopList → ColorStopItem は許容範囲。
