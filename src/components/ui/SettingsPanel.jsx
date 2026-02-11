import { useState, useEffect } from 'react';
import { useClipboard } from '../../hooks/useClipboard';
import { formatColor } from '../../utils/colorConversion';
import { parseGradientCSS } from '../../utils/gradientParser';
import { ANIMATION_TYPES } from '../../utils/gradientAnimation';
import { checkGradientAccessibility } from '../../utils/accessibilityCheck';
import { HARMONY_TYPES, colorsToGradientStops } from '../../utils/colorHarmony';

const DISPLAY_FORMATS = ['HEX', 'RGB', 'HSL'];
const COPY_FORMATS = ['一括コピー', 'CSS変数', 'Tailwind', '配列'];

const SettingsPanel = ({
  isOpen,
  onClose,
  isDarkMode = false,
  gradientConfig,
  displayFormat,
  onDisplayFormatChange,
  onColorAdjust,
  onColorReset,
  onImportGradient,
  onApplyHarmony,
  initialTab = 'adjust',
}) => {
  const [hueShift, setHueShift] = useState(0);
  const [saturationScale, setSaturationScale] = useState(100);
  const [lightnessScale, setLightnessScale] = useState(100);
  const [copiedFormat, setCopiedFormat] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [importCss, setImportCss] = useState('');
  const [importError, setImportError] = useState('');
  const [selectedAnimation, setSelectedAnimation] = useState('rotate');
  const [animationDuration, setAnimationDuration] = useState(3);
  const [animationCode, setAnimationCode] = useState('');
  const [accessibilityResult, setAccessibilityResult] = useState(null);
  const { copy, isCopied } = useClipboard();

  const buttonClass = (isActive) => `
    rounded px-3 py-1 text-xs font-medium transition-colors
    ${isActive
      ? isDarkMode
        ? 'bg-slate-600 text-white'
        : 'bg-gray-800 text-white'
      : isDarkMode
        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
    }
  `;

  const tabClass = (isActive) => `
    px-3 py-1.5 text-xs font-medium transition-colors rounded-t
    ${isActive
      ? isDarkMode
        ? 'bg-gray-700 text-white border-b-2 border-blue-500'
        : 'bg-white text-gray-800 border-b-2 border-gray-800'
      : isDarkMode
        ? 'text-gray-400 hover:text-gray-200'
        : 'text-gray-500 hover:text-gray-700'
    }
  `;

  const labelClass = `text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`;
  const valueClass = `text-xs min-w-[60px] ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`;

  // Update active tab when initialTab changes (when opening via quick buttons)
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  // Apply color adjustments when sliders change
  useEffect(() => {
    if (onColorAdjust && (hueShift !== 0 || saturationScale !== 100 || lightnessScale !== 100)) {
      onColorAdjust(hueShift, saturationScale, lightnessScale);
    }
  }, [hueShift, saturationScale, lightnessScale, onColorAdjust]);

  // Check accessibility when colorStops change
  useEffect(() => {
    if (gradientConfig?.colorStops) {
      const result = checkGradientAccessibility(gradientConfig.colorStops);
      setAccessibilityResult(result);
    }
  }, [gradientConfig?.colorStops]);

  // Generate animation code when settings change
  useEffect(() => {
    if (gradientConfig) {
      const animType = ANIMATION_TYPES.find(a => a.value === selectedAnimation);
      if (animType) {
        const code = animType.generator(gradientConfig, animationDuration);
        setAnimationCode(code);
      }
    }
  }, [gradientConfig, selectedAnimation, animationDuration]);

  const handleCopyFormat = (format) => {
    if (!gradientConfig) return;

    const colors = gradientConfig.colorStops.map(s => {
      if (displayFormat === 'ALL' || displayFormat === 'HEX') {
        return s.color;
      }
      return formatColor(s.color, displayFormat);
    });

    let copyText = '';

    switch (format) {
      case 'CSS変数':
        copyText = colors.map((c, i) => `--color-${i + 1}: ${c};`).join('\n');
        break;
      case 'Tailwind':
        copyText = colors.map((c, i) => `'color-${i + 1}': '${c}',`).join('\n');
        break;
      case '配列':
        copyText = JSON.stringify(colors);
        break;
      default:
        copyText = colors.join(', ');
    }

    copy(copyText);
    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  const handleResetAdjustments = () => {
    setHueShift(0);
    setSaturationScale(100);
    setLightnessScale(100);
    if (onColorReset) {
      onColorReset();
    }
  };

  const handleImport = () => {
    if (!importCss.trim()) {
      setImportError('CSSコードを入力してください');
      return;
    }

    const parsed = parseGradientCSS(importCss);
    if (!parsed) {
      setImportError('グラデーションを解析できませんでした');
      return;
    }

    if (onImportGradient) {
      onImportGradient(parsed);
      setImportCss('');
      setImportError('');
    }
  };

  const handleApplyHarmony = (harmonyType, baseColor) => {
    const harmony = HARMONY_TYPES.find(h => h.value === harmonyType);
    if (harmony && onApplyHarmony) {
      const colors = harmony.generator(baseColor);
      const colorStops = colorsToGradientStops(colors);
      onApplyHarmony(colorStops);
    }
  };

  const shortcuts = [
    { key: 'R', label: 'ランダムカラー' },
    { key: 'D', label: 'ダークモード切替' },
    { key: 'S', label: '設定パネル' },
    { key: 'F', label: 'お気に入りに追加' },
    { key: 'Ctrl+Z', label: '元に戻す' },
    { key: 'Ctrl+Y', label: 'やり直し' },
  ];

  const baseColor = gradientConfig?.colorStops?.[0]?.color || '#ff6b6b';

  return (
    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
      }`}
    >
      <div
        className={`border-b px-4 py-4 md:px-6 ${
          isDarkMode
            ? 'border-gray-700 bg-gray-800'
            : 'border-gray-200 bg-gray-50'
        }`}
      >
        {/* タブ */}
        <div className="mb-4 flex gap-1 border-b border-gray-600/30">
          <button onClick={() => setActiveTab('adjust')} className={tabClass(activeTab === 'adjust')}>
            色調整
          </button>
          <button onClick={() => setActiveTab('import')} className={tabClass(activeTab === 'import')}>
            インポート
          </button>
          <button onClick={() => setActiveTab('harmony')} className={tabClass(activeTab === 'harmony')}>
            配色提案
          </button>
          <button onClick={() => setActiveTab('animation')} className={tabClass(activeTab === 'animation')}>
            アニメーション
          </button>
          <button onClick={() => setActiveTab('accessibility')} className={tabClass(activeTab === 'accessibility')}>
            アクセシビリティ
          </button>
          <button onClick={() => setActiveTab('shortcuts')} className={tabClass(activeTab === 'shortcuts')}>
            ショートカット
          </button>
        </div>

        {/* 色調整タブ */}
        {activeTab === 'adjust' && (
          <div className="space-y-4">
            {/* 表示形式 */}
            <div className="flex items-center gap-2">
              <span className={labelClass}>表示形式:</span>
              <div className="flex gap-1">
                {DISPLAY_FORMATS.map((format) => (
                  <button
                    key={format}
                    onClick={() => onDisplayFormatChange(format)}
                    className={buttonClass(displayFormat === format)}
                  >
                    {format}
                  </button>
                ))}
              </div>
            </div>

            {/* 色の微調整 */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className={labelClass}>色の微調整</span>
                <button
                  onClick={handleResetAdjustments}
                  className={`text-xs ${isDarkMode ? 'text-slate-400 hover:text-slate-300' : 'text-blue-600 hover:text-blue-700'}`}
                >
                  リセット
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <span className={valueClass}>H: {hueShift > 0 ? '+' : ''}{hueShift}°</span>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={hueShift}
                    onChange={(e) => setHueShift(Number(e.target.value))}
                    className={`flex-1 ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className={valueClass}>S: {saturationScale}%</span>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={saturationScale}
                    onChange={(e) => setSaturationScale(Number(e.target.value))}
                    className={`flex-1 ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className={valueClass}>L: {lightnessScale}%</span>
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={lightnessScale}
                    onChange={(e) => setLightnessScale(Number(e.target.value))}
                    className={`flex-1 ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
                  />
                </div>
              </div>
            </div>

            {/* 一括コピー */}
            <div className="flex items-center gap-2">
              <span className={labelClass}>一括コピー:</span>
              <div className="flex gap-1">
                {COPY_FORMATS.map((format) => (
                  <button
                    key={format}
                    onClick={() => handleCopyFormat(format)}
                    className={`${buttonClass(copiedFormat === format)} ${
                      copiedFormat === format ? '!bg-green-600 !text-white' : ''
                    }`}
                  >
                    {copiedFormat === format ? 'Copied!' : format}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* インポートタブ */}
        {activeTab === 'import' && (
          <div className="space-y-3">
            <p className={labelClass}>CSSグラデーションコードを貼り付けてインポート</p>
            <textarea
              value={importCss}
              onChange={(e) => { setImportCss(e.target.value); setImportError(''); }}
              placeholder="linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%)"
              className={`w-full rounded border p-2 font-mono text-xs ${
                isDarkMode
                  ? 'border-gray-600 bg-gray-700 text-gray-200 placeholder-gray-500'
                  : 'border-gray-300 bg-white text-gray-700 placeholder-gray-400'
              }`}
              rows={3}
            />
            {importError && <p className="text-xs text-red-500">{importError}</p>}
            <div className="flex items-center justify-between">
              <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                対応: linear-gradient, radial-gradient, conic-gradient
              </p>
              <button onClick={handleImport} className={buttonClass(true)}>
                インポート
              </button>
            </div>
          </div>
        )}

        {/* 配色提案タブ */}
        {activeTab === 'harmony' && (
          <div className="space-y-3">
            <p className={labelClass}>最初の色を基準に配色を生成</p>
            <div className="flex items-center gap-2 mb-3">
              <span className={labelClass}>基準色:</span>
              <div
                className="h-6 w-6 rounded border"
                style={{ backgroundColor: baseColor }}
              />
              <span className={valueClass}>{baseColor}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {HARMONY_TYPES.map((harmony) => {
                const previewColors = harmony.generator(baseColor);
                return (
                  <button
                    key={harmony.value}
                    onClick={() => handleApplyHarmony(harmony.value, baseColor)}
                    className={`flex items-center gap-2 rounded border p-2 transition-colors ${
                      isDarkMode
                        ? 'border-gray-600 hover:bg-gray-700'
                        : 'border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex gap-0.5">
                      {previewColors.slice(0, 4).map((c, i) => (
                        <div
                          key={i}
                          className="h-4 w-4 rounded-sm"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {harmony.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* アニメーションタブ */}
        {activeTab === 'animation' && (
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className={labelClass}>種類:</span>
                <select
                  value={selectedAnimation}
                  onChange={(e) => setSelectedAnimation(e.target.value)}
                  className={`rounded border px-2 py-1 text-xs ${
                    isDarkMode
                      ? 'border-gray-600 bg-gray-700 text-gray-200'
                      : 'border-gray-300 bg-white text-gray-700'
                  }`}
                >
                  {ANIMATION_TYPES.map((anim) => (
                    <option key={anim.value} value={anim.value}>{anim.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className={labelClass}>時間:</span>
                <input
                  type="number"
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={animationDuration}
                  onChange={(e) => setAnimationDuration(Number(e.target.value))}
                  className={`w-16 rounded border px-2 py-1 text-xs ${
                    isDarkMode
                      ? 'border-gray-600 bg-gray-700 text-gray-200'
                      : 'border-gray-300 bg-white text-gray-700'
                  }`}
                />
                <span className={labelClass}>秒</span>
              </div>
            </div>
            <div className={`rounded border p-2 ${
              isDarkMode ? 'border-gray-600 bg-gray-900' : 'border-gray-200 bg-white'
            }`}>
              <pre className="overflow-x-auto">
                <code className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {animationCode}
                </code>
              </pre>
            </div>
            <button
              onClick={() => copy(animationCode)}
              className={buttonClass(isCopied(animationCode))}
            >
              {isCopied(animationCode) ? 'コピーしました!' : 'コードをコピー'}
            </button>
          </div>
        )}

        {/* アクセシビリティタブ */}
        {activeTab === 'accessibility' && accessibilityResult && (
          <div className="space-y-3">
            <p className={labelClass}>テキストの読みやすさをチェック（WCAG 2.1基準）</p>

            <div className={`rounded border p-3 ${
              isDarkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'
            }`}>
              <div className="mb-2 flex items-center justify-between">
                <span className={`font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  推奨: {accessibilityResult.recommendedLabel}
                </span>
                <div
                  className="h-6 w-6 rounded border"
                  style={{ backgroundColor: accessibilityResult.recommendedTextColor }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`mb-1 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    白文字 (最小コントラスト: {accessibilityResult.minWhiteContrast.toFixed(2)}:1)
                  </p>
                  {accessibilityResult.white.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div
                        className="h-4 w-4 rounded"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className={item.wcag.pass ? 'text-green-500' : 'text-red-500'}>
                        {item.wcag.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className={`mb-1 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    黒文字 (最小コントラスト: {accessibilityResult.minBlackContrast.toFixed(2)}:1)
                  </p>
                  {accessibilityResult.black.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div
                        className="h-4 w-4 rounded"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className={item.wcag.pass ? 'text-green-500' : 'text-red-500'}>
                        {item.wcag.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ショートカットタブ */}
        {activeTab === 'shortcuts' && (
          <div className="flex flex-wrap gap-2">
            {shortcuts.map((shortcut) => (
              <div
                key={shortcut.key}
                className={`flex items-center gap-1 rounded px-2 py-1 ${
                  isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                }`}
              >
                <kbd className={`rounded px-1.5 py-0.5 text-xs font-mono ${
                  isDarkMode
                    ? 'bg-gray-600 text-gray-200'
                    : 'bg-white text-gray-700 border border-gray-300'
                }`}>
                  {shortcut.key}
                </kbd>
                <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {shortcut.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 折りたたむボタン */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm transition-colors ${
              isDarkMode
                ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700'
            }`}
          >
            折りたたむ
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
