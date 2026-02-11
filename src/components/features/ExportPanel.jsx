import { useState, useMemo } from 'react';
import { useClipboard } from '../../hooks/useClipboard';
import CopyButton from '../ui/CopyButton';
import {
  exportAsCSS,
  exportAsTailwind,
  exportAsSCSS,
  exportAsSVG,
  downloadAsPNG,
  downloadAsJPG,
  downloadAsSVG,
  exportLayersAsCSS,
  exportLayersAsSVG,
  downloadLayersAsPNG,
  downloadLayersAsJPG,
  downloadLayersAsSVG,
} from '../../utils/exportGradient';

const EXPORT_FORMATS = {
  css: { label: 'CSS', exportFn: exportAsCSS },
  tailwind: { label: 'Tailwind', exportFn: exportAsTailwind },
  scss: { label: 'SCSS', exportFn: exportAsSCSS },
  svg: { label: 'SVG Code', exportFn: exportAsSVG },
};

const LAYER_EXPORT_FORMATS = {
  css: { label: 'CSS', exportFn: exportLayersAsCSS },
  svg: { label: 'SVG Code', exportFn: (layers) => exportLayersAsSVG(layers, 800, 600) },
};

const SIZE_PRESETS = [
  { label: '1920×1080', width: 1920, height: 1080 },
  { label: '1080×1080', width: 1080, height: 1080 },
  { label: '800×600', width: 800, height: 600 },
  { label: 'カスタム', width: null, height: null },
];

const ExportPanel = ({ config, isDarkMode = false, layers = null, useLayerMode = false }) => {
  const [selectedFormat, setSelectedFormat] = useState('css');
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(2); // デフォルト: 800×600
  const [customWidth, setCustomWidth] = useState(800);
  const [customHeight, setCustomHeight] = useState(600);
  const { copy, isCopied } = useClipboard();

  const getExportSize = () => {
    const preset = SIZE_PRESETS[selectedSizeIndex];
    if (preset.width === null) {
      return { width: customWidth, height: customHeight };
    }
    return { width: preset.width, height: preset.height };
  };

  // Determine available formats based on mode
  const availableFormats = useLayerMode ? LAYER_EXPORT_FORMATS : EXPORT_FORMATS;

  // Reset format if switching modes
  const currentFormat = useMemo(() => {
    if (useLayerMode && !LAYER_EXPORT_FORMATS[selectedFormat]) {
      return 'css';
    }
    return selectedFormat;
  }, [useLayerMode, selectedFormat]);

  const exportCode = useMemo(() => {
    if (useLayerMode && layers) {
      const format = LAYER_EXPORT_FORMATS[currentFormat];
      return format ? format.exportFn(layers) : '';
    }
    const format = EXPORT_FORMATS[currentFormat];
    return format ? format.exportFn(config) : '';
  }, [useLayerMode, layers, config, currentFormat]);

  const handleDownloadPNG = async () => {
    const { width, height } = getExportSize();
    if (useLayerMode && layers) {
      await downloadLayersAsPNG(layers, 'gradient.png', width, height);
    } else {
      await downloadAsPNG(config, 'gradient.png', width, height);
    }
  };

  const handleDownloadJPG = async () => {
    const { width, height } = getExportSize();
    if (useLayerMode && layers) {
      await downloadLayersAsJPG(layers, 'gradient.jpg', width, height);
    } else {
      await downloadAsJPG(config, 'gradient.jpg', width, height);
    }
  };

  const handleDownloadSVG = () => {
    const { width, height } = getExportSize();
    if (useLayerMode && layers) {
      downloadLayersAsSVG(layers, 'gradient.svg', width, height);
    } else {
      downloadAsSVG(config, 'gradient.svg', width, height);
    }
  };

  return (
    <div className="space-y-3">
      {/* Format selector */}
      <div className="flex items-center justify-between gap-4">
        <h2 className={`text-base font-medium transition-colors ${
          isDarkMode ? 'text-gray-200' : 'text-gray-800'
        }`}>
          エクスポート
          {useLayerMode && (
            <span className={`ml-2 text-xs ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              (レイヤーモード)
            </span>
          )}
        </h2>
      </div>

      {/* Format tabs */}
      <div className="flex flex-wrap gap-1">
        {Object.entries(availableFormats).map(([key, { label }]) => (
          <button
            key={key}
            onClick={() => setSelectedFormat(key)}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
              currentFormat === key
                ? isDarkMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-white'
                : isDarkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Code display */}
      <div className="space-y-2">
        <div className="flex items-center justify-end">
          <CopyButton
            text={exportCode}
            isCopied={isCopied(exportCode)}
            onCopy={copy}
            isDarkMode={isDarkMode}
          />
        </div>
        <div className={`max-h-40 overflow-y-auto rounded-lg border p-3 transition-colors ${
          isDarkMode
            ? 'border-gray-600 bg-gray-700'
            : 'border-gray-200 bg-white'
        }`}>
          <pre className="overflow-x-auto">
            <code className={`block font-mono text-xs leading-relaxed transition-colors ${
              isDarkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {exportCode}
            </code>
          </pre>
        </div>
      </div>

      {/* Download buttons */}
      <div className="space-y-2">
        <h3 className={`text-sm font-medium transition-colors ${
          isDarkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>画像としてダウンロード</h3>

        {/* Size selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>サイズ:</span>
          {SIZE_PRESETS.map((preset, index) => (
            <button
              key={preset.label}
              onClick={() => setSelectedSizeIndex(index)}
              className={`rounded px-2 py-1 text-xs transition-colors ${
                selectedSizeIndex === index
                  ? isDarkMode
                    ? 'bg-slate-600 text-white'
                    : 'bg-gray-800 text-white'
                  : isDarkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Custom size inputs */}
        {SIZE_PRESETS[selectedSizeIndex].width === null && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={customWidth}
              onChange={(e) => setCustomWidth(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max="4096"
              className={`w-20 rounded border px-2 py-1 text-xs ${
                isDarkMode
                  ? 'border-gray-600 bg-gray-700 text-gray-200'
                  : 'border-gray-300 bg-white text-gray-700'
              }`}
            />
            <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>×</span>
            <input
              type="number"
              value={customHeight}
              onChange={(e) => setCustomHeight(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max="4096"
              className={`w-20 rounded border px-2 py-1 text-xs ${
                isDarkMode
                  ? 'border-gray-600 bg-gray-700 text-gray-200'
                  : 'border-gray-300 bg-white text-gray-700'
              }`}
            />
            <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>px</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleDownloadPNG}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            PNG
          </button>
          <button
            onClick={handleDownloadJPG}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            JPG
          </button>
          <button
            onClick={handleDownloadSVG}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              isDarkMode
                ? 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            SVG
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportPanel;
