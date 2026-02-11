import { useState } from 'react';
import { parseGradientCSS } from '../../utils/gradientParser';

const GradientImport = ({ onImport, isDarkMode = false, onClose }) => {
  const [cssInput, setCssInput] = useState('');
  const [error, setError] = useState('');

  const handleImport = () => {
    if (!cssInput.trim()) {
      setError('CSSコードを入力してください');
      return;
    }

    const parsed = parseGradientCSS(cssInput);

    if (!parsed) {
      setError('グラデーションを解析できませんでした。形式を確認してください。');
      return;
    }

    onImport(parsed);
    setCssInput('');
    setError('');
    onClose?.();
  };

  const exampleCSS = `linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 50%, #45b7d1 100%)`;

  return (
    <div className={`rounded-lg border p-4 ${
      isDarkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'
    }`}>
      <h3 className={`mb-3 text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
        CSSからインポート
      </h3>

      <textarea
        value={cssInput}
        onChange={(e) => {
          setCssInput(e.target.value);
          setError('');
        }}
        placeholder={`例: ${exampleCSS}`}
        className={`mb-2 w-full rounded border p-2 font-mono text-xs ${
          isDarkMode
            ? 'border-gray-500 bg-gray-600 text-gray-200 placeholder-gray-400'
            : 'border-gray-300 bg-white text-gray-700 placeholder-gray-400'
        }`}
        rows={3}
      />

      {error && (
        <p className="mb-2 text-xs text-red-500">{error}</p>
      )}

      <div className="flex items-center justify-between">
        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          対応形式: linear-gradient, radial-gradient, conic-gradient
        </p>
        <div className="flex gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                isDarkMode
                  ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              キャンセル
            </button>
          )}
          <button
            onClick={handleImport}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'bg-blue-600 text-white hover:bg-blue-500'
                : 'bg-gray-800 text-white hover:bg-gray-700'
            }`}
          >
            インポート
          </button>
        </div>
      </div>
    </div>
  );
};

export default GradientImport;
