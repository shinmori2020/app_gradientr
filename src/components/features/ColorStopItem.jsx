import { formatColor } from '../../utils/colorConversion';

const ColorStopItem = ({
  stop,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
  canRemove,
  canMoveUp,
  canMoveDown,
  isDarkMode = false,
  displayFormat = 'HEX',
}) => {
  const displayValue = formatColor(stop.color, displayFormat);

  const arrowButtonClass = `flex-shrink-0 rounded p-1 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
    isDarkMode
      ? 'text-gray-400 hover:bg-gray-600 hover:text-gray-200'
      : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
  }`;

  return (
    <div className={`flex items-center gap-2 rounded-lg border p-3 transition-colors md:gap-3 ${
      isDarkMode
        ? 'border-gray-600 bg-gray-700'
        : 'border-gray-200 bg-white'
    }`}>
      {/* 上下移動ボタン */}
      <div className="flex flex-col gap-0.5">
        <button
          onClick={onMoveUp}
          disabled={!canMoveUp}
          className={arrowButtonClass}
          title="上に移動"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
        <button
          onClick={onMoveDown}
          disabled={!canMoveDown}
          className={arrowButtonClass}
          title="下に移動"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      <input
        type="color"
        value={stop.color}
        onChange={(e) => onUpdate({ color: e.target.value })}
        className="h-8 w-8 flex-shrink-0 cursor-pointer rounded border-none"
      />

      <input
        type="text"
        value={displayValue}
        onChange={(e) => onUpdate({ color: e.target.value })}
        className={`w-28 flex-shrink-0 rounded border px-2 py-1 text-sm transition-colors md:w-36 ${
          isDarkMode
            ? 'border-gray-600 bg-gray-600 text-gray-200'
            : 'border-gray-200 bg-white text-gray-700'
        }`}
      />

      <input
        type="range"
        min="0"
        max="100"
        value={stop.position}
        onChange={(e) => onUpdate({ position: Number(e.target.value) })}
        className={`min-w-0 flex-1 ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
      />
      <input
        type="number"
        min="0"
        max="100"
        value={stop.position}
        onChange={(e) => {
          const value = Math.min(100, Math.max(0, Number(e.target.value) || 0));
          onUpdate({ position: value });
        }}
        className={`w-12 flex-shrink-0 rounded border px-1 py-0.5 text-center text-xs transition-colors ${
          isDarkMode
            ? 'border-gray-600 bg-gray-600 text-gray-200'
            : 'border-gray-200 bg-white text-gray-700'
        }`}
      />
      <span className={`flex-shrink-0 text-xs transition-colors ${
        isDarkMode ? 'text-gray-400' : 'text-gray-500'
      }`}>
        %
      </span>

      <button
        onClick={onRemove}
        disabled={!canRemove}
        className={`flex-shrink-0 rounded p-1 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
          isDarkMode
            ? 'text-gray-400 hover:bg-gray-600 hover:text-gray-200'
            : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
        }`}
      >
        ×
      </button>
    </div>
  );
};

export default ColorStopItem;
