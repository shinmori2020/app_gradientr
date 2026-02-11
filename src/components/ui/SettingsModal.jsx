const SettingsModal = ({ isOpen, onClose, settings, onSettingsChange }) => {
  if (!isOpen) return null;

  const isDark = settings.isDarkMode;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className={`w-full max-w-md rounded-lg p-6 shadow-xl ${
        isDark ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className={`text-xl font-semibold ${
            isDark ? 'text-white' : 'text-gray-800'
          }`}>設定</h2>
          <button
            onClick={onClose}
            className={`text-2xl ${
              isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          {/* プリセット表示設定 */}
          <div className="flex items-center justify-between">
            <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>プリセットを表示</span>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={settings.showPresets}
                onChange={(e) =>
                  onSettingsChange({ ...settings, showPresets: e.target.checked })
                }
                className="peer sr-only"
              />
              <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-gray-800 peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
            </label>
          </div>

          {/* 履歴表示設定 */}
          <div className="flex items-center justify-between">
            <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>履歴を表示</span>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={settings.showHistory}
                onChange={(e) =>
                  onSettingsChange({ ...settings, showHistory: e.target.checked })
                }
                className="peer sr-only"
              />
              <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-gray-800 peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
            </label>
          </div>

          {/* お気に入り表示設定 */}
          <div className="flex items-center justify-between">
            <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>お気に入りを表示</span>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={settings.showFavorites}
                onChange={(e) =>
                  onSettingsChange({
                    ...settings,
                    showFavorites: e.target.checked,
                  })
                }
                className="peer sr-only"
              />
              <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-gray-800 peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
            </label>
          </div>

          {/* ダークモード設定 */}
          <div className="flex items-center justify-between">
            <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>ダークモード</span>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={settings.isDarkMode}
                onChange={(e) =>
                  onSettingsChange({ ...settings, isDarkMode: e.target.checked })
                }
                className="peer sr-only"
              />
              <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-gray-800 peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              isDark
                ? 'bg-gray-700 text-white hover:bg-gray-600'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
