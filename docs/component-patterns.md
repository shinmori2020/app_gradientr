# コンポーネント設計パターン（Gradientr）

Gradientr固有のコンポーネント設計パターン集。

---

## 1. コンポーネント一覧と責務

### レイアウト・汎用UI（Swatchrと共通）

| コンポーネント | 責務 |
| --- | --- |
| AppLayout | ページ全体のレイアウト（ヘッダー + メインコンテンツ） |
| CopyButton | テキストをクリップボードにコピーするボタン |
| CodeBlock | CSSコード表示エリア + コピーボタン |
| Toast | コピー成功等の一時的な通知 |

### 機能コンポーネント（Gradientr固有）

| コンポーネント | 責務 |
| --- | --- |
| GradientPreview | グラデーションのリアルタイムプレビュー表示 |
| GradientTypeSelector | リニア / ラジアルの切り替えタブ |
| DirectionPicker | 方向プリセット（8方向）+ 角度スライダー |
| ColorStopList | カラーストップの一覧管理（追加・削除） |
| ColorStopItem | 個別カラーストップ（色・位置の設定） |
| PresetList | プリセットグラデーション一覧 |

---

## 2. App.jsx の全体構成

```jsx
import { useState, useMemo } from 'react';
import AppLayout from './components/layout/AppLayout';
import GradientPreview from './components/features/GradientPreview';
import GradientTypeSelector from './components/features/GradientTypeSelector';
import DirectionPicker from './components/features/DirectionPicker';
import ColorStopList from './components/features/ColorStopList';
import PresetList from './components/features/PresetList';
import CodeBlock from './components/ui/CodeBlock';
import { generateGradientCSS } from './utils/gradientGenerator';

const INITIAL_COLOR_STOPS = [
  { id: 1, color: '#ff6b6b', position: 0 },
  { id: 2, color: '#4ecdc4', position: 50 },
  { id: 3, color: '#45b7d1', position: 100 },
];

function App() {
  // state
  const [gradientType, setGradientType] = useState('linear');
  const [angle, setAngle] = useState(135);
  const [radialShape, setRadialShape] = useState('circle');
  const [radialPosition, setRadialPosition] = useState('center');
  const [colorStops, setColorStops] = useState(INITIAL_COLOR_STOPS);

  // 派生値
  const gradientCSS = useMemo(() => generateGradientCSS({
    type: gradientType,
    angle,
    radialShape,
    radialPosition,
    colorStops,
  }), [gradientType, angle, radialShape, radialPosition, colorStops]);

  const cssCode = `background: ${gradientCSS};`;

  // プリセット適用
  const handlePresetSelect = (preset) => {
    setGradientType(preset.type);
    setAngle(preset.angle);
    setColorStops(preset.colorStops.map((stop, i) => ({
      ...stop,
      id: Date.now() + i,
    })));
  };

  return (
    <AppLayout title="Gradientr">
      <div className="space-y-6">
        <GradientPreview gradient={gradientCSS} />
        <GradientTypeSelector value={gradientType} onChange={setGradientType} />
        {gradientType === 'linear' ? (
          <DirectionPicker angle={angle} onAngleChange={setAngle} />
        ) : (
          /* ラジアル用の設定UI */
        )}
        <ColorStopList
          colorStops={colorStops}
          onChange={setColorStops}
        />
        <CodeBlock code={cssCode} language="CSS" />
        <PresetList onSelect={handlePresetSelect} />
      </div>
    </AppLayout>
  );
}

export default App;
```

---

## 3. 各コンポーネントの設計

### GradientPreview — プレビュー表示

プレビューエリアは大きめに確保し、動的なインラインスタイルでグラデーションを表示する。

```jsx
const GradientPreview = ({ gradient }) => {
  return (
    <div
      className="h-48 w-full rounded-xl border border-gray-200 shadow-sm md:h-64"
      style={{ background: gradient }}
    />
  );
};

export default GradientPreview;
```

ポイント：
- `style={{ background: gradient }}` でCSS文字列をそのまま適用
- 高さはモバイル `h-48`、PC `h-64` でレスポンシブ対応
- 角丸と枠線で周囲との調和を保つ

### GradientTypeSelector — 種類切り替え

```jsx
const TYPES = [
  { value: 'linear', label: 'リニア' },
  { value: 'radial', label: 'ラジアル' },
];

const GradientTypeSelector = ({ value, onChange }) => {
  return (
    <div className="flex gap-2">
      {TYPES.map((type) => (
        <button
          key={type.value}
          onClick={() => onChange(type.value)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            value === type.value
              ? 'bg-gray-800 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
};

export default GradientTypeSelector;
```

ポイント：
- タブ切り替えのUIパターン
- アクティブ状態を `bg-gray-800 text-white` で視覚的に区別

### DirectionPicker — 方向・角度選択

```jsx
import { DIRECTION_PRESETS } from '../../constants/directions';

const DirectionPicker = ({ angle, onAngleChange }) => {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-medium text-gray-800">方向</h2>

      {/* プリセットボタン（8方向） */}
      <div className="flex flex-wrap gap-2">
        {DIRECTION_PRESETS.map((preset) => (
          <button
            key={preset.angle}
            onClick={() => onAngleChange(preset.angle)}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm transition-colors ${
              angle === preset.angle
                ? 'border-gray-800 bg-gray-800 text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* 角度スライダー */}
      <div className="flex items-center gap-4">
        <input
          type="range"
          min="0"
          max="360"
          value={angle}
          onChange={(e) => onAngleChange(Number(e.target.value))}
          className="w-full accent-gray-800"
        />
        <span className="w-12 text-right text-sm text-gray-600">
          {angle}°
        </span>
      </div>
    </div>
  );
};

export default DirectionPicker;
```

ポイント：
- プリセットボタンとスライダーの2つの操作方法を提供
- どちらを操作しても同じ `angle` stateが更新される
- スライダーはネイティブの `input[type="range"]` を使用

### ColorStopList — カラーストップ一覧

```jsx
import ColorStopItem from './ColorStopItem';

const MAX_STOPS = 5;
const MIN_STOPS = 2;

const ColorStopList = ({ colorStops, onChange }) => {
  const handleAdd = () => {
    if (colorStops.length >= MAX_STOPS) return;
    const newStop = {
      id: Date.now(),
      color: '#888888',
      position: 100,
    };
    onChange([...colorStops, newStop]);
  };

  const handleRemove = (id) => {
    if (colorStops.length <= MIN_STOPS) return;
    onChange(colorStops.filter((stop) => stop.id !== id));
  };

  const handleUpdate = (id, updates) => {
    onChange(
      colorStops.map((stop) =>
        stop.id === id ? { ...stop, ...updates } : stop
      )
    );
  };

  return (
    <div className="space-y-3">
      <h2 className="text-base font-medium text-gray-800">カラーストップ</h2>

      <div className="space-y-2">
        {colorStops.map((stop) => (
          <ColorStopItem
            key={stop.id}
            stop={stop}
            onUpdate={(updates) => handleUpdate(stop.id, updates)}
            onRemove={() => handleRemove(stop.id)}
            canRemove={colorStops.length > MIN_STOPS}
          />
        ))}
      </div>

      {colorStops.length < MAX_STOPS && (
        <button
          onClick={handleAdd}
          className="rounded-lg border border-dashed border-gray-300 px-4 py-2 text-sm text-gray-500 transition-colors hover:border-gray-400 hover:text-gray-700"
        >
          + 色を追加
        </button>
      )}
    </div>
  );
};

export default ColorStopList;
```

ポイント：
- 追加・削除・更新のロジックをこのコンポーネントに集約
- 最大5色、最低2色の制限を管理
- `canRemove` propsで子コンポーネントの削除ボタンを制御

### ColorStopItem — 個別カラーストップ

```jsx
const ColorStopItem = ({ stop, onUpdate, onRemove, canRemove }) => {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3">
      {/* カラーピッカー */}
      <input
        type="color"
        value={stop.color}
        onChange={(e) => onUpdate({ color: e.target.value })}
        className="h-8 w-8 cursor-pointer rounded border-none"
      />

      {/* HEX入力 */}
      <input
        type="text"
        value={stop.color}
        onChange={(e) => onUpdate({ color: e.target.value })}
        className="w-24 rounded border border-gray-200 px-2 py-1 text-sm text-gray-700"
      />

      {/* 位置スライダー */}
      <input
        type="range"
        min="0"
        max="100"
        value={stop.position}
        onChange={(e) => onUpdate({ position: Number(e.target.value) })}
        className="flex-1 accent-gray-800"
      />
      <span className="w-10 text-right text-xs text-gray-500">
        {stop.position}%
      </span>

      {/* 削除ボタン */}
      <button
        onClick={onRemove}
        disabled={!canRemove}
        className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-30"
      >
        ×
      </button>
    </div>
  );
};

export default ColorStopItem;
```

ポイント：
- カラーピッカー、HEX入力、位置スライダー、削除ボタンを1行に配置
- `onUpdate` で部分的な更新を親に通知（`{ color: '...' }` や `{ position: 50 }`）
- 削除不可の場合は `disabled` で視覚的に無効化

### PresetList — プリセット一覧

```jsx
import { GRADIENT_PRESETS } from '../../constants/presets';

const PresetList = ({ onSelect }) => {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-medium text-gray-800">プリセット</h2>
      <div className="flex flex-wrap gap-3">
        {GRADIENT_PRESETS.map((preset) => {
          const gradient = preset.colorStops
            .map((s) => `${s.color} ${s.position}%`)
            .join(', ');
          const bg = `linear-gradient(135deg, ${gradient})`;

          return (
            <button
              key={preset.name}
              onClick={() => onSelect(preset)}
              className="group flex flex-col items-center gap-1"
            >
              <div
                className="h-12 w-12 rounded-lg border border-gray-200 shadow-sm transition-transform group-hover:scale-110"
                style={{ background: bg }}
              />
              <span className="text-xs text-gray-500">{preset.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PresetList;
```

ポイント：
- 各プリセットをサムネイル表示（小さな正方形にグラデーション）
- ホバーで拡大アニメーション（`group-hover:scale-110`）
- クリックで親コンポーネントに設定値を一括通知

---

## 4. カスタムフック（Swatchrと共通）

### useClipboard

```jsx
import { useState, useCallback } from 'react';

export const useClipboard = (resetDelay = 1500) => {
  const [copiedText, setCopiedText] = useState(null);

  const copy = useCallback(async (text) => {
    await navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), resetDelay);
  }, [resetDelay]);

  return { copy, copiedText, isCopied: (text) => copiedText === text };
};
```

---

## 5. 状態管理の全体図

```
App.jsx
├── gradientType ──→ GradientTypeSelector
├── angle ─────────→ DirectionPicker
├── radialShape ───→ （ラジアル設定UI）
├── radialPosition → （ラジアル設定UI）
├── colorStops ────→ ColorStopList → ColorStopItem
│
├── gradientCSS（useMemo で派生）
│   ├──→ GradientPreview（style={{ background: gradientCSS }}）
│   └──→ CodeBlock（CSSコード表示）
│
└── handlePresetSelect → PresetList（プリセット適用で全stateを一括更新）
```

すべてのstateはApp.jsxで管理し、各コンポーネントにはpropsとコールバックで渡す。
コンポーネントの階層は最大2階層（App → List → Item）に収める。
