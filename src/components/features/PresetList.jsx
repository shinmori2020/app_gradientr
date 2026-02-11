import { GRADIENT_PRESETS } from '../../constants/presets';

const PresetList = ({ onSelect, isDarkMode = false, customPresets = [], onRemoveCustomPreset }) => {
  const renderPresetButton = (preset, isCustom = false) => {
    const gradient = preset.colorStops
      .map((s) => `${s.color} ${s.position}%`)
      .join(', ');
    const bg = `linear-gradient(135deg, ${gradient})`;

    return (
      <div key={preset.id || preset.name} className="group relative flex flex-col items-center gap-1">
        <button
          onClick={() => onSelect(preset)}
          className="flex flex-col items-center gap-1"
        >
          <div
            className={`h-12 w-12 rounded-lg border shadow-sm transition-transform group-hover:scale-110 ${
              isDarkMode ? 'border-gray-600' : 'border-gray-200'
            }`}
            style={{ background: bg }}
          />
          <span className={`max-w-16 truncate text-xs transition-colors ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>{preset.name}</span>
        </button>
        {isCustom && onRemoveCustomPreset && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveCustomPreset(preset.id);
            }}
            className={`absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-xs opacity-0 transition-opacity group-hover:opacity-100 ${
              isDarkMode
                ? 'bg-red-600 text-white hover:bg-red-500'
                : 'bg-red-500 text-white hover:bg-red-400'
            }`}
            title="削除"
          >
            ×
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Custom presets */}
      {customPresets.length > 0 && (
        <div className="space-y-2">
          <h3 className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            マイプリセット
          </h3>
          <div className="flex flex-wrap gap-3">
            {customPresets.map((preset) => renderPresetButton(preset, true))}
          </div>
        </div>
      )}

      {/* Default presets */}
      <div className="space-y-2">
        {customPresets.length > 0 && (
          <h3 className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            デフォルト
          </h3>
        )}
        <div className="flex flex-wrap gap-3">
          {GRADIENT_PRESETS.map((preset) => renderPresetButton(preset))}
        </div>
      </div>
    </div>
  );
};

export default PresetList;
