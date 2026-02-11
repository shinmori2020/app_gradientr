import { DIRECTION_PRESETS } from '../../constants/directions';

const DirectionPicker = ({ angle, onAngleChange, isDarkMode = false }) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {DIRECTION_PRESETS.map((preset) => (
          <button
            key={preset.angle}
            onClick={() => onAngleChange(preset.angle)}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm transition-colors ${
              angle === preset.angle
                ? isDarkMode
                  ? 'border-slate-600 bg-slate-600 text-white'
                  : 'border-gray-800 bg-gray-800 text-white'
                : isDarkMode
                  ? 'border-gray-600 bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <input
          type="range"
          min="0"
          max="360"
          value={angle}
          onChange={(e) => onAngleChange(Number(e.target.value))}
          className={`w-full ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
        />
        <span className={`w-12 flex-shrink-0 text-right text-sm transition-colors ${
          isDarkMode ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {angle}°
        </span>
      </div>
    </div>
  );
};

export default DirectionPicker;
