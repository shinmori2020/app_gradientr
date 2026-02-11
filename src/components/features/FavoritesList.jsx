import { useState } from 'react';
import { generateGradientCSS, generateLayeredGradientCSS } from '../../utils/gradientGenerator';
import Modal from '../ui/Modal';

const FavoritesList = ({ favorites, onSelect, onRemove, onUpdateName, isDarkMode = false, isOpen, onClose }) => {
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  const handleStartEdit = (favorite) => {
    setEditingId(favorite.id);
    setEditingName(favorite.name);
  };

  const handleSaveEdit = (id) => {
    if (editingName.trim()) {
      onUpdateName(id, editingName.trim());
    }
    setEditingId(null);
    setEditingName('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleSelect = (favorite) => {
    onSelect(favorite);
    onClose();
  };

  // Generate gradient preview for a favorite
  const getGradientPreview = (favorite) => {
    if (favorite.isLayerMode && favorite.layers) {
      return generateLayeredGradientCSS(favorite.layers);
    }
    return generateGradientCSS({
      type: favorite.type,
      angle: favorite.angle,
      radialShape: favorite.radialShape,
      radialPosition: favorite.radialPosition,
      colorStops: favorite.colorStops,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`お気に入り (${favorites.length})`} isDarkMode={isDarkMode}>
      {favorites.length === 0 ? (
        <div className={`rounded-lg border p-4 text-center text-sm transition-colors ${
          isDarkMode
            ? 'border-gray-600 bg-gray-700 text-gray-400'
            : 'border-gray-200 bg-gray-50 text-gray-500'
        }`}>
          お気に入りはまだありません
        </div>
      ) : (
        <div className="space-y-2">
          {favorites.map((favorite) => {
            const gradient = getGradientPreview(favorite);

            return (
              <div
                key={favorite.id}
                className={`group flex items-center gap-3 rounded-lg border p-2 transition-all ${
                  isDarkMode
                    ? 'border-gray-600 bg-gray-700 hover:shadow-md'
                    : 'border-gray-200 bg-white hover:shadow-sm'
                }`}
              >
                <button
                  onClick={() => handleSelect(favorite)}
                  className={`h-16 w-16 flex-shrink-0 rounded-lg border shadow-sm transition-transform hover:scale-105 ${
                    isDarkMode ? 'border-gray-600' : 'border-gray-200'
                  }`}
                  style={{ background: gradient }}
                  title="クリックで適用"
                />

                {editingId === favorite.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(favorite.id);
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                      className={`flex-1 rounded border px-2 py-1 text-sm ${
                        isDarkMode
                          ? 'border-gray-600 bg-gray-600 text-gray-200'
                          : 'border-gray-300 bg-white text-gray-700'
                      }`}
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveEdit(favorite.id)}
                      className={`text-xs transition-colors ${
                        isDarkMode
                          ? 'text-gray-300 hover:text-gray-100'
                          : 'text-gray-600 hover:text-gray-800'
                      }`}
                    >
                      保存
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className={`text-xs transition-colors ${
                        isDarkMode
                          ? 'text-gray-400 hover:text-gray-200'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      キャンセル
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => handleSelect(favorite)}
                      className={`flex-1 truncate text-left text-sm ${
                        isDarkMode ? 'text-gray-200' : 'text-gray-700'
                      }`}
                    >
                      {favorite.name}
                      {favorite.isLayerMode && (
                        <span className={`ml-2 text-xs ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                          レイヤー
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => handleStartEdit(favorite)}
                      className={`flex-shrink-0 rounded px-2 py-1 text-xs transition-colors ${
                        isDarkMode
                          ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      編集
                    </button>
                    <button
                      onClick={() => onRemove(favorite.id)}
                      className={`flex-shrink-0 rounded px-2 py-1 text-xs transition-colors ${
                        isDarkMode
                          ? 'bg-gray-600 text-white hover:bg-gray-500'
                          : 'bg-gray-800 text-white hover:bg-gray-700'
                      }`}
                    >
                      削除
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
};

export default FavoritesList;
