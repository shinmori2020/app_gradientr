import { useState } from 'react';
import ColorStopItem from './ColorStopItem';

const MAX_STOPS = 5;
const MIN_STOPS = 2;

const ColorStopList = ({ colorStops, onChange, isDarkMode = false, displayFormat = 'HEX', onReverse, onDistribute, onSavePreset, useCompactMode = false }) => {
  const [swapPair, setSwapPair] = useState(null); // { fromIndex, toIndex }
  const [disableTransition, setDisableTransition] = useState(false);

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
        stop.id === id ? { ...stop, ...updates } : stop,
      ),
    );
  };

  const handleMoveUp = (index) => {
    if (index === 0 || swapPair || disableTransition) return;
    setSwapPair({ fromIndex: index, toIndex: index - 1 });

    setTimeout(() => {
      setDisableTransition(true);
      setSwapPair(null);
      const newStops = [...colorStops];
      [newStops[index - 1], newStops[index]] = [newStops[index], newStops[index - 1]];
      onChange(newStops);

      // DOMが確実に更新されるまで待機
      setTimeout(() => {
        setDisableTransition(false);
      }, 20);
    }, 200);
  };

  const handleMoveDown = (index) => {
    if (index === colorStops.length - 1 || swapPair || disableTransition) return;
    setSwapPair({ fromIndex: index, toIndex: index + 1 });

    setTimeout(() => {
      setDisableTransition(true);
      setSwapPair(null);
      const newStops = [...colorStops];
      [newStops[index], newStops[index + 1]] = [newStops[index + 1], newStops[index]];
      onChange(newStops);

      setTimeout(() => {
        setDisableTransition(false);
      }, 20);
    }, 200);
  };

  return (
    <div className="space-y-2">
      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        {onReverse && (
          <button
            onClick={onReverse}
            className={`flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title="色の順序を反転"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="17 1 21 5 17 9" />
              <path d="M3 11V9a4 4 0 0 1 4-4h14" />
              <polyline points="7 23 3 19 7 15" />
              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
            反転
          </button>
        )}
        {onDistribute && (
          <button
            onClick={onDistribute}
            className={`flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title="色を均等に配置"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            均等配置
          </button>
        )}
        {onSavePreset && (
          <button
            onClick={onSavePreset}
            className={`flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title="プリセットとして保存"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            保存
          </button>
        )}
      </div>

      {/* カラーストップリスト（レイヤーモード時かつ4つ以上の場合はスクロール） */}
      <div className={`relative space-y-2 ${useCompactMode && colorStops.length > 3 ? 'max-h-56 overflow-y-auto pr-1' : ''}`}>
        {colorStops.map((stop, index) => {
          let translateY = 0;
          if (swapPair) {
            if (index === swapPair.fromIndex) {
              // 移動元：移動先の方向へ移動
              translateY = swapPair.toIndex > swapPair.fromIndex ? 'calc(100% + 8px)' : 'calc(-100% - 8px)';
            } else if (index === swapPair.toIndex) {
              // 移動先：移動元の方向へ移動
              translateY = swapPair.fromIndex > swapPair.toIndex ? 'calc(100% + 8px)' : 'calc(-100% - 8px)';
            }
          }

          return (
            <div
              key={stop.id}
              className={disableTransition ? '' : 'transition-transform duration-200 ease-in-out'}
              style={{
                transform: translateY ? `translateY(${translateY})` : 'translateY(0)',
              }}
            >
              <ColorStopItem
                stop={stop}
                onUpdate={(updates) => handleUpdate(stop.id, updates)}
                onRemove={() => handleRemove(stop.id)}
                onMoveUp={() => handleMoveUp(index)}
                onMoveDown={() => handleMoveDown(index)}
                canRemove={colorStops.length > MIN_STOPS}
                canMoveUp={index > 0 && !swapPair}
                canMoveDown={index < colorStops.length - 1 && !swapPair}
                isDarkMode={isDarkMode}
                displayFormat={displayFormat}
              />
            </div>
          );
        })}
      </div>

      {colorStops.length < MAX_STOPS && (
        <button
          onClick={handleAdd}
          className={`w-full rounded-lg border border-dashed px-4 py-2 text-sm transition-colors ${
            isDarkMode
              ? 'border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-300'
              : 'border-gray-300 text-gray-500 hover:border-gray-400 hover:text-gray-700'
          }`}
        >
          + 色を追加
        </button>
      )}
    </div>
  );
};

export default ColorStopList;
