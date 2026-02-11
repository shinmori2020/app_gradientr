import { generateGradientCSS } from '../../utils/gradientGenerator';

const RADIAL_SHAPES = [
  { value: 'circle', label: '円形' },
  { value: 'ellipse', label: '楕円' },
];

const RADIAL_POSITIONS = [
  { value: 'center', label: '中央' },
  { value: 'top', label: '上' },
  { value: 'bottom', label: '下' },
  { value: 'left', label: '左' },
  { value: 'right', label: '右' },
  { value: 'top left', label: '左上' },
  { value: 'top right', label: '右上' },
  { value: 'bottom left', label: '左下' },
  { value: 'bottom right', label: '右下' },
];

const BLEND_MODES = [
  { value: 'normal', label: '通常' },
  { value: 'multiply', label: '乗算' },
  { value: 'screen', label: 'スクリーン' },
  { value: 'overlay', label: 'オーバーレイ' },
  { value: 'darken', label: '暗く' },
  { value: 'lighten', label: '明るく' },
  { value: 'color-dodge', label: '覆い焼き' },
  { value: 'color-burn', label: '焼き込み' },
  { value: 'hard-light', label: 'ハードライト' },
  { value: 'soft-light', label: 'ソフトライト' },
  { value: 'difference', label: '差の絶対値' },
  { value: 'exclusion', label: '除外' },
  { value: 'hue', label: '色相' },
  { value: 'saturation', label: '彩度' },
  { value: 'color', label: 'カラー' },
  { value: 'luminosity', label: '輝度' },
];

const GradientLayerPanel = ({
  layers,
  activeLayerId,
  onSelectLayer,
  onAddLayer,
  onRemoveLayer,
  onUpdateLayer,
  onDuplicateLayer,
  onMoveLayer,
  onToggleVisibility,
  isDarkMode = false,
  canAddLayer = true,
  maxLayers = 10,
}) => {
  return (
    <div className={`rounded-lg border p-3 ${
      isDarkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'
    }`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className={`text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
          レイヤー ({layers.length}/{maxLayers})
        </h3>
        <button
          onClick={onAddLayer}
          disabled={!canAddLayer}
          className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
            !canAddLayer
              ? 'cursor-not-allowed bg-gray-400 text-gray-200'
              : isDarkMode
                ? 'bg-slate-600 text-white hover:bg-slate-500'
                : 'bg-gray-800 text-white hover:bg-gray-700'
          }`}
        >
          + 追加
        </button>
      </div>

      {/* レイヤーリスト（最大高さ制限+スクロール） */}
      <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
        {layers.map((layer, index) => {
          const gradient = generateGradientCSS({
            type: layer.type,
            angle: layer.angle,
            radialShape: layer.radialShape,
            radialPosition: layer.radialPosition,
            colorStops: layer.colorStops,
          });
          const isActive = layer.id === activeLayerId;

          return (
            <div
              key={layer.id}
              className={`rounded-lg border p-2 transition-colors ${
                isActive
                  ? isDarkMode
                    ? 'border-blue-500 bg-gray-600'
                    : 'border-blue-500 bg-blue-50'
                  : isDarkMode
                    ? 'border-gray-600 hover:border-gray-500'
                    : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {/* Visibility toggle */}
                <button
                  onClick={() => onToggleVisibility(layer.id)}
                  className={`flex-shrink-0 p-1 ${
                    layer.visible
                      ? isDarkMode ? 'text-gray-300' : 'text-gray-600'
                      : isDarkMode ? 'text-gray-500' : 'text-gray-400'
                  }`}
                  title={layer.visible ? '非表示にする' : '表示する'}
                >
                  {layer.visible ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  )}
                </button>

                {/* Preview */}
                <button
                  onClick={() => onSelectLayer(layer.id)}
                  className="flex flex-1 items-center gap-2"
                >
                  <div
                    className={`h-8 w-8 flex-shrink-0 rounded border ${
                      isDarkMode ? 'border-gray-500' : 'border-gray-300'
                    }`}
                    style={{
                      background: gradient,
                      opacity: layer.opacity / 100,
                    }}
                  />
                  <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    レイヤー {index + 1}
                  </span>
                </button>

                {/* Move buttons */}
                <div className="flex gap-1">
                  <button
                    onClick={() => onMoveLayer(layer.id, 'up')}
                    disabled={index === 0}
                    className={`p-1 ${
                      index === 0
                        ? 'opacity-30'
                        : isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                    }`}
                    title="上に移動"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="18 15 12 9 6 15" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onMoveLayer(layer.id, 'down')}
                    disabled={index === layers.length - 1}
                    className={`p-1 ${
                      index === layers.length - 1
                        ? 'opacity-30'
                        : isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                    }`}
                    title="下に移動"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                {/* Duplicate button */}
                <button
                  onClick={() => onDuplicateLayer(layer.id)}
                  className={`p-1 ${
                    isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
                  }`}
                  title="複製"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>

                {/* Delete button */}
                {layers.length > 1 && (
                  <button
                    onClick={() => onRemoveLayer(layer.id)}
                    className={`p-1 ${
                      isDarkMode ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-600'
                    }`}
                    title="削除"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Layer settings (shown when active) */}
              {isActive && (
                <div className="mt-3 space-y-2 border-t pt-2 border-gray-500/30">
                  {/* Opacity slider */}
                  <div className="flex items-center gap-2">
                    <span className={`w-16 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      不透明度
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={layer.opacity}
                      onChange={(e) => onUpdateLayer(layer.id, { opacity: Number(e.target.value) })}
                      className={`flex-1 ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
                    />
                    <span className={`w-10 text-right text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {layer.opacity}%
                    </span>
                  </div>

                  {/* Blend mode selector */}
                  <div className="flex items-center gap-2">
                    <span className={`w-16 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      合成
                    </span>
                    <select
                      value={layer.blendMode}
                      onChange={(e) => onUpdateLayer(layer.id, { blendMode: e.target.value })}
                      className={`flex-1 rounded border px-2 py-1 text-xs ${
                        isDarkMode
                          ? 'border-gray-500 bg-gray-600 text-gray-200'
                          : 'border-gray-300 bg-white text-gray-700'
                      }`}
                    >
                      {BLEND_MODES.map((mode) => (
                        <option key={mode.value} value={mode.value}>
                          {mode.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Radial shape selector (only for radial type) */}
                  {layer.type === 'radial' && (
                    <div className="flex items-center gap-2">
                      <span className={`w-16 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        形状
                      </span>
                      <select
                        value={layer.radialShape}
                        onChange={(e) => onUpdateLayer(layer.id, { radialShape: e.target.value })}
                        className={`flex-1 rounded border px-2 py-1 text-xs ${
                          isDarkMode
                            ? 'border-gray-500 bg-gray-600 text-gray-200'
                            : 'border-gray-300 bg-white text-gray-700'
                        }`}
                      >
                        {RADIAL_SHAPES.map((shape) => (
                          <option key={shape.value} value={shape.value}>
                            {shape.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Radial position selector (for radial and conic types) */}
                  {(layer.type === 'radial' || layer.type === 'conic') && (
                    <div className="flex items-center gap-2">
                      <span className={`w-16 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        位置
                      </span>
                      <select
                        value={layer.radialPosition}
                        onChange={(e) => onUpdateLayer(layer.id, { radialPosition: e.target.value })}
                        className={`flex-1 rounded border px-2 py-1 text-xs ${
                          isDarkMode
                            ? 'border-gray-500 bg-gray-600 text-gray-200'
                            : 'border-gray-300 bg-white text-gray-700'
                        }`}
                      >
                        {RADIAL_POSITIONS.map((pos) => (
                          <option key={pos.value} value={pos.value}>
                            {pos.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GradientLayerPanel;
