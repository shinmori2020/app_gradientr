import { generateGradientCSS, generateLayeredGradientCSS } from '../../utils/gradientGenerator';
import Modal from '../ui/Modal';

const GradientHistory = ({ history, onSelect, onRemove, onClear, isDarkMode = false, isOpen, onClose }) => {
  const handleSelect = (item) => {
    onSelect(item);
    onClose();
  };

  // Generate gradient preview for an item
  const getGradientPreview = (item) => {
    if (item.isLayerMode && item.layers) {
      return generateLayeredGradientCSS(item.layers);
    }
    return generateGradientCSS({
      type: item.type,
      angle: item.angle,
      radialShape: item.radialShape,
      radialPosition: item.radialPosition,
      colorStops: item.colorStops,
    });
  };

  // Generate label for an item
  const getItemLabel = (item) => {
    if (item.isLayerMode && item.layers) {
      return `レイヤー (${item.layers.length}枚)`;
    }
    const typeLabel = item.type === 'linear' ? 'リニア' : item.type === 'radial' ? 'ラジアル' : item.type;
    return `${typeLabel} ${item.type === 'linear' ? `${item.angle}°` : ''} (${item.colorStops.length}色)`;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`履歴 (${history.length})`} isDarkMode={isDarkMode}>
      {history.length === 0 ? (
        <div className={`rounded-lg border p-4 text-center text-sm transition-colors ${
          isDarkMode
            ? 'border-gray-600 bg-gray-700 text-gray-400'
            : 'border-gray-200 bg-gray-50 text-gray-500'
        }`}>
          履歴はまだありません
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex justify-end">
            <button
              onClick={onClear}
              className={`rounded px-2 py-1 text-xs transition-colors ${
                isDarkMode
                  ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              すべて削除
            </button>
          </div>

          {history.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 rounded-lg border p-2 transition-all ${
                isDarkMode
                  ? 'border-gray-600 bg-gray-700 hover:shadow-md'
                  : 'border-gray-200 bg-white hover:shadow-sm'
              }`}
            >
              <button
                onClick={() => handleSelect(item)}
                className={`h-16 w-16 flex-shrink-0 rounded-lg border shadow-sm transition-transform hover:scale-105 ${
                  isDarkMode ? 'border-gray-600' : 'border-gray-200'
                }`}
                style={{ background: getGradientPreview(item) }}
                title="クリックで適用"
              />
              <button
                onClick={() => handleSelect(item)}
                className={`flex-1 text-left text-sm ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-700'
                }`}
              >
                {getItemLabel(item)}
                {item.isLayerMode && (
                  <span className={`ml-2 text-xs ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                    レイヤー
                  </span>
                )}
              </button>
              <button
                onClick={() => onRemove(item.id)}
                className={`flex-shrink-0 rounded px-2 py-1 text-xs transition-colors ${
                  isDarkMode
                    ? 'bg-gray-600 text-white hover:bg-gray-500'
                    : 'bg-gray-800 text-white hover:bg-gray-700'
                }`}
              >
                削除
              </button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};

export default GradientHistory;
