const TYPES = [
  { value: 'linear', label: 'リニア' },
  { value: 'radial', label: 'ラジアル' },
  { value: 'conic', label: 'コニック' },
];

const GradientTypeSelector = ({ value, onChange, isDarkMode = false }) => {
  return (
    <div className="flex gap-2">
      {TYPES.map((type) => (
        <button
          key={type.value}
          onClick={() => onChange(type.value)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            value === type.value
              ? isDarkMode
                ? 'bg-slate-600 text-white'
                : 'bg-gray-800 text-white'
              : isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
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
