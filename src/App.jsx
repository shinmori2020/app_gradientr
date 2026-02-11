import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import GradientPreview from './components/features/GradientPreview';
import GradientTypeSelector from './components/features/GradientTypeSelector';
import DirectionPicker from './components/features/DirectionPicker';
import ColorStopList from './components/features/ColorStopList';
import PresetList from './components/features/PresetList';
import GradientHistory from './components/features/GradientHistory';
import FavoritesList from './components/features/FavoritesList';
import ExportPanel from './components/features/ExportPanel';
import HeaderButtons from './components/ui/HeaderButtons';
import SettingsPanel from './components/ui/SettingsPanel';
import { generateGradientCSS } from './utils/gradientGenerator';
import GradientLayerPanel from './components/features/GradientLayerPanel';
import { useGradientLayers } from './hooks/useGradientLayers';
import { generateRandomGradient } from './utils/randomGradient';
import { adjustColorHSL } from './utils/colorConversion';
import { useGradientHistory } from './hooks/useGradientHistory';
import { useFavorites } from './hooks/useFavorites';
import { useClipboard } from './hooks/useClipboard';
import { useCustomPresets } from './hooks/useCustomPresets';

const INITIAL_COLOR_STOPS = [
  { id: 1, color: '#ff6b6b', position: 0 },
  { id: 2, color: '#4ecdc4', position: 50 },
  { id: 3, color: '#45b7d1', position: 100 },
];

function App() {
  const [gradientType, setGradientType] = useState('linear');
  const [angle, setAngle] = useState(135);
  const [radialShape, setRadialShape] = useState('circle');
  const [radialPosition, setRadialPosition] = useState('center');
  const [colorStops, setColorStops] = useState(INITIAL_COLOR_STOPS);
  const [baseColorStops, setBaseColorStops] = useState(INITIAL_COLOR_STOPS);
  const [showAllSettings, setShowAllSettings] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState('adjust');
  const [displayFormat, setDisplayFormat] = useState('HEX');
  const [repeatSize, setRepeatSize] = useState(25);
  const { history, saveToHistory, clearHistory, removeFromHistory } = useGradientHistory();
  const {
    favorites,
    addToFavorites,
    removeFromFavorites,
    updateFavoriteName,
    isFavorited,
  } = useFavorites();
  const { copy } = useClipboard();
  const { customPresets, savePreset, removePreset } = useCustomPresets();
  const [useLayerMode, setUseLayerMode] = useState(false);

  // Undo/Redo state
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const isUndoRedoRef = useRef(false);

  // Save state to undo stack
  const saveToUndoStack = useCallback(() => {
    if (isUndoRedoRef.current) return;
    const currentState = {
      gradientType,
      angle,
      radialShape,
      radialPosition,
      colorStops: JSON.parse(JSON.stringify(colorStops)),
    };
    undoStackRef.current = [...undoStackRef.current.slice(-49), currentState];
    redoStackRef.current = [];
  }, [gradientType, angle, radialShape, radialPosition, colorStops]);

  // Undo
  const handleUndo = useCallback(() => {
    if (undoStackRef.current.length === 0) return;

    // Save current state to redo stack
    const currentState = {
      gradientType,
      angle,
      radialShape,
      radialPosition,
      colorStops: JSON.parse(JSON.stringify(colorStops)),
    };
    redoStackRef.current = [...redoStackRef.current, currentState];

    // Pop from undo stack and apply
    const prevState = undoStackRef.current.pop();
    isUndoRedoRef.current = true;
    setGradientType(prevState.gradientType);
    setAngle(prevState.angle);
    setRadialShape(prevState.radialShape);
    setRadialPosition(prevState.radialPosition);
    setColorStops(prevState.colorStops);
    setBaseColorStops(prevState.colorStops);
    isUndoRedoRef.current = false;
  }, [gradientType, angle, radialShape, radialPosition, colorStops]);

  // Redo
  const handleRedo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;

    // Save current state to undo stack
    const currentState = {
      gradientType,
      angle,
      radialShape,
      radialPosition,
      colorStops: JSON.parse(JSON.stringify(colorStops)),
    };
    undoStackRef.current = [...undoStackRef.current, currentState];

    // Pop from redo stack and apply
    const nextState = redoStackRef.current.pop();
    isUndoRedoRef.current = true;
    setGradientType(nextState.gradientType);
    setAngle(nextState.angle);
    setRadialShape(nextState.radialShape);
    setRadialPosition(nextState.radialPosition);
    setColorStops(nextState.colorStops);
    setBaseColorStops(nextState.colorStops);
    isUndoRedoRef.current = false;
  }, [gradientType, angle, radialShape, radialPosition, colorStops]);
  const {
    layers,
    activeLayerId,
    activeLayer,
    setActiveLayerId,
    setLayersFromData,
    addLayer,
    removeLayer,
    updateLayer,
    duplicateLayer,
    moveLayer,
    toggleVisibility,
    canAddLayer,
    maxLayers,
  } = useGradientLayers();

  const gradientConfig = useMemo(
    () => ({
      type: gradientType,
      angle,
      radialShape,
      radialPosition,
      colorStops,
      repeatSize,
    }),
    [gradientType, angle, radialShape, radialPosition, colorStops, repeatSize],
  );

  const gradientCSS = useMemo(
    () => generateGradientCSS(gradientConfig),
    [gradientConfig],
  );

  const handlePresetSelect = (preset) => {
    saveToUndoStack();
    setGradientType(preset.type);
    setAngle(preset.angle);
    const newStops = preset.colorStops.map((stop, i) => ({
      ...stop,
      id: Date.now() + i,
    }));
    setColorStops(newStops);
    setBaseColorStops(newStops);
  };

  const handleRandomGradient = useCallback(() => {
    if (useLayerMode && activeLayer) {
      // レイヤーモードの場合、アクティブレイヤーをランダム化
      const random = generateRandomGradient();
      updateLayer(activeLayerId, {
        type: random.type,
        angle: random.angle,
        colorStops: random.colorStops,
      });
    } else {
      saveToUndoStack();
      const random = generateRandomGradient();
      setGradientType(random.type);
      setAngle(random.angle);
      setColorStops(random.colorStops);
      setBaseColorStops(random.colorStops);
    }
  }, [useLayerMode, activeLayer, activeLayerId, updateLayer, saveToUndoStack]);

  const handleHistorySelect = (item) => {
    saveToUndoStack();
    if (item.isLayerMode && item.layers) {
      // レイヤーモードの履歴を復元
      setUseLayerMode(true);
      setLayersFromData(item.layers);
    } else {
      // 通常モードの履歴を復元
      setUseLayerMode(false);
      setGradientType(item.type);
      setAngle(item.angle);
      setRadialShape(item.radialShape);
      setRadialPosition(item.radialPosition);
      setColorStops(item.colorStops);
      setBaseColorStops(item.colorStops);
    }
  };

  const handleFavoriteSelect = (item) => {
    saveToUndoStack();
    if (item.isLayerMode && item.layers) {
      // レイヤーモードのお気に入りを復元
      setUseLayerMode(true);
      setLayersFromData(item.layers);
    } else {
      // 通常モードのお気に入りを復元
      setUseLayerMode(false);
      setGradientType(item.type);
      setAngle(item.angle);
      setRadialShape(item.radialShape);
      setRadialPosition(item.radialPosition);
      setColorStops(item.colorStops);
      setBaseColorStops(item.colorStops);
    }
  };

  const handleToggleFavorite = useCallback(() => {
    // Normalize color stops for comparison (remove id)
    const normalizeColorStops = (stops) =>
      stops.map(({ color, position }) => ({ color, position }));

    let currentGradient;
    if (useLayerMode) {
      // レイヤーモード
      currentGradient = {
        isLayerMode: true,
        layers: layers.map((layer) => ({
          type: layer.type,
          angle: layer.angle,
          radialShape: layer.radialShape,
          radialPosition: layer.radialPosition,
          colorStops: layer.colorStops,
          visible: layer.visible,
          opacity: layer.opacity,
          blendMode: layer.blendMode,
        })),
      };
    } else {
      // 通常モード
      currentGradient = {
        isLayerMode: false,
        type: gradientType,
        angle,
        radialShape,
        radialPosition,
        colorStops,
      };
    }

    if (isFavorited(currentGradient)) {
      // Find and remove matching favorite
      const favorite = favorites.find((fav) => {
        if (currentGradient.isLayerMode !== (fav.isLayerMode || false)) {
          return false;
        }
        if (currentGradient.isLayerMode) {
          // Compare layers
          if (!fav.layers || fav.layers.length !== currentGradient.layers.length) {
            return false;
          }
          return currentGradient.layers.every((layer, i) => {
            const favLayer = fav.layers[i];
            return (
              layer.type === favLayer.type &&
              layer.angle === favLayer.angle &&
              JSON.stringify(normalizeColorStops(layer.colorStops)) ===
                JSON.stringify(normalizeColorStops(favLayer.colorStops))
            );
          });
        } else {
          return (
            fav.type === currentGradient.type &&
            fav.angle === currentGradient.angle &&
            fav.radialShape === currentGradient.radialShape &&
            JSON.stringify(fav.radialPosition) === JSON.stringify(currentGradient.radialPosition) &&
            JSON.stringify(normalizeColorStops(fav.colorStops)) ===
              JSON.stringify(normalizeColorStops(currentGradient.colorStops))
          );
        }
      });
      if (favorite) {
        removeFromFavorites(favorite.id);
      }
    } else {
      addToFavorites(currentGradient);
    }
  }, [gradientType, angle, radialShape, radialPosition, colorStops, useLayerMode, layers, isFavorited, favorites, removeFromFavorites, addToFavorites]);

  const handleShareClick = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('gradient', btoa(JSON.stringify(gradientConfig)));
    navigator.clipboard.writeText(url.toString());
    alert('共有URLをコピーしました！');
  };

  // Color adjustment handler
  const handleColorAdjust = useCallback((hueShift, saturationScale, lightnessScale) => {
    const adjustedStops = baseColorStops.map((stop) => ({
      ...stop,
      color: adjustColorHSL(stop.color, hueShift, saturationScale, lightnessScale),
    }));
    setColorStops(adjustedStops);
  }, [baseColorStops]);

  // Color reset handler - restore colors to base state
  const handleColorReset = useCallback(() => {
    setColorStops(baseColorStops);
  }, [baseColorStops]);

  // Update base colors when user manually changes colors
  const handleColorStopsChange = (newStops) => {
    if (useLayerMode && activeLayer) {
      updateLayer(activeLayerId, { colorStops: newStops });
    } else {
      saveToUndoStack();
      setColorStops(newStops);
      setBaseColorStops(newStops);
    }
  };

  // Get current color stops (from layer or main state)
  const currentColorStops = useMemo(() => {
    if (useLayerMode && activeLayer) {
      return activeLayer.colorStops;
    }
    return colorStops;
  }, [useLayerMode, activeLayer, colorStops]);

  // Get current gradient type (from layer or main state)
  const currentGradientType = useMemo(() => {
    if (useLayerMode && activeLayer) {
      return activeLayer.type;
    }
    return gradientType;
  }, [useLayerMode, activeLayer, gradientType]);

  // Get current angle (from layer or main state)
  const currentAngle = useMemo(() => {
    if (useLayerMode && activeLayer) {
      return activeLayer.angle;
    }
    return angle;
  }, [useLayerMode, activeLayer, angle]);

  // Handle gradient type change (layer-aware)
  const handleGradientTypeChange = useCallback((type) => {
    if (useLayerMode && activeLayer) {
      updateLayer(activeLayerId, { type });
    } else {
      setGradientType(type);
    }
  }, [useLayerMode, activeLayer, activeLayerId, updateLayer]);

  // Handle angle change (layer-aware)
  const handleAngleChange = useCallback((newAngle) => {
    if (useLayerMode && activeLayer) {
      updateLayer(activeLayerId, { angle: newAngle });
    } else {
      setAngle(newAngle);
    }
  }, [useLayerMode, activeLayer, activeLayerId, updateLayer]);

  // Save current gradient as custom preset
  const handleSavePreset = useCallback(() => {
    const name = prompt('プリセット名を入力してください:', `マイプリセット ${customPresets.length + 1}`);
    if (name !== null) {
      savePreset({
        type: gradientType,
        angle,
        radialShape,
        radialPosition,
        colorStops,
      }, name);
    }
  }, [gradientType, angle, radialShape, radialPosition, colorStops, customPresets.length, savePreset]);

  // Reverse color stops order
  const handleReverseColors = useCallback(() => {
    const stops = useLayerMode && activeLayer ? activeLayer.colorStops : colorStops;
    const reversed = [...stops].reverse().map((stop) => ({
      ...stop,
      position: 100 - stop.position,
    }));

    if (useLayerMode && activeLayer) {
      updateLayer(activeLayerId, { colorStops: reversed });
    } else {
      saveToUndoStack();
      setColorStops(reversed);
      setBaseColorStops(reversed);
    }
  }, [colorStops, useLayerMode, activeLayer, activeLayerId, updateLayer, saveToUndoStack]);

  // Distribute color stops evenly
  const handleDistributeColors = useCallback(() => {
    const stops = useLayerMode && activeLayer ? activeLayer.colorStops : colorStops;
    const count = stops.length;
    if (count < 2) return;

    const distributed = stops.map((stop, index) => ({
      ...stop,
      position: Math.round((index / (count - 1)) * 100),
    }));

    if (useLayerMode && activeLayer) {
      updateLayer(activeLayerId, { colorStops: distributed });
    } else {
      saveToUndoStack();
      setColorStops(distributed);
      setBaseColorStops(distributed);
    }
  }, [colorStops, useLayerMode, activeLayer, activeLayerId, updateLayer, saveToUndoStack]);

  // Import gradient from CSS
  const handleImportGradient = useCallback((parsed) => {
    saveToUndoStack();
    if (parsed.type) setGradientType(parsed.type);
    if (parsed.angle !== undefined) setAngle(parsed.angle);
    if (parsed.radialShape) setRadialShape(parsed.radialShape);
    if (parsed.radialPosition) setRadialPosition(parsed.radialPosition);
    if (parsed.colorStops) {
      setColorStops(parsed.colorStops);
      setBaseColorStops(parsed.colorStops);
    }
  }, [saveToUndoStack]);

  // Apply color harmony
  const handleApplyHarmony = useCallback((newColorStops) => {
    if (useLayerMode && activeLayer) {
      updateLayer(activeLayerId, { colorStops: newColorStops });
    } else {
      saveToUndoStack();
      setColorStops(newColorStops);
      setBaseColorStops(newColorStops);
    }
  }, [useLayerMode, activeLayer, activeLayerId, updateLayer, saveToUndoStack]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger shortcuts when typing in input fields
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'r':
          handleRandomGradient();
          break;
        case 'd':
          setIsDarkMode((prev) => !prev);
          break;
        case 's':
          setSettingsInitialTab('adjust');
          setShowSettingsPanel((prev) => !prev);
          break;
        case 'f':
          handleToggleFavorite();
          break;
        case 'e':
          setShowAllSettings((prev) => !prev);
          break;
        case 'c':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const colors = colorStops.map((s) => s.color).join(', ');
            copy(colors);
          }
          break;
        case 'z':
          if ((e.ctrlKey || e.metaKey) && !e.altKey) {
            e.preventDefault();
            e.stopPropagation();
            if (e.shiftKey) {
              handleRedo();
            } else {
              handleUndo();
            }
          }
          break;
        case 'y':
          if ((e.ctrlKey || e.metaKey) && !e.altKey) {
            e.preventDefault();
            e.stopPropagation();
            handleRedo();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleToggleFavorite, colorStops, copy, handleUndo, handleRedo, handleRandomGradient]);

  // Save to history when gradient changes (debounced - 2 seconds for less spam)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (useLayerMode) {
        // レイヤーモード: レイヤー全体を保存
        saveToHistory({
          isLayerMode: true,
          layers: layers.map((layer) => ({
            id: layer.id,
            type: layer.type,
            angle: layer.angle,
            radialShape: layer.radialShape,
            radialPosition: layer.radialPosition,
            colorStops: layer.colorStops,
            visible: layer.visible,
            opacity: layer.opacity,
            blendMode: layer.blendMode,
          })),
        });
      } else {
        // 通常モード
        saveToHistory({
          isLayerMode: false,
          type: gradientType,
          angle,
          radialShape,
          radialPosition,
          colorStops,
        });
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [gradientType, angle, radialShape, radialPosition, colorStops, saveToHistory, useLayerMode, layers]);

  return (
    <div className={`flex h-screen flex-col transition-colors duration-300 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* ヘッダー */}
      <header className={`flex flex-shrink-0 items-center justify-between border-b px-4 py-3 md:px-6 transition-all duration-300 ${
        isDarkMode
          ? 'border-slate-900 bg-slate-950'
          : 'border-gray-200 bg-white'
      }`}>
        <div className="flex items-center gap-3">
          <h1 className={`text-lg font-semibold transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Gradientr</h1>
          {/* ヘルプツールチップ */}
          <div className="group relative">
            <button
              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs transition-colors ${
                isDarkMode
                  ? 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-gray-200'
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300 hover:text-gray-700'
              }`}
            >
              ?
            </button>
            <div className={`absolute left-0 top-full z-50 mt-2 hidden w-56 rounded-lg border p-3 text-xs shadow-lg group-hover:block ${
              isDarkMode
                ? 'border-gray-600 bg-gray-800 text-gray-300'
                : 'border-gray-200 bg-white text-gray-600'
            }`}>
              <div className="space-y-1.5">
                <div className="font-medium mb-2">キーボードショートカット</div>
                <div className="flex justify-between"><span>R</span><span>ランダム</span></div>
                <div className="flex justify-between"><span>D</span><span>ダークモード</span></div>
                <div className="flex justify-between"><span>F</span><span>お気に入り追加</span></div>
                <div className="flex justify-between"><span>E</span><span>プリセット表示</span></div>
                <div className="flex justify-between"><span>S</span><span>設定パネル（色調整）</span></div>
              </div>
            </div>
          </div>
          {/* クイックアクセスボタン */}
          <div className="hidden md:flex items-center gap-1 ml-2">
            {[
              { tab: 'adjust', label: '色調整' },
              { tab: 'import', label: 'インポート' },
              { tab: 'harmony', label: '配色' },
              { tab: 'animation', label: 'アニメ' },
              { tab: 'accessibility', label: 'A11y' },
            ].map(({ tab, label }) => {
              const isActive = showSettingsPanel && settingsInitialTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    if (isActive) {
                      setShowSettingsPanel(false);
                    } else {
                      setSettingsInitialTab(tab);
                      setShowSettingsPanel(true);
                    }
                  }}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? isDarkMode
                        ? 'bg-slate-600 text-white'
                        : 'bg-gray-800 text-white'
                      : isDarkMode
                        ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
                        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        <HeaderButtons
          onFavoriteClick={handleToggleFavorite}
          onFavoritesListClick={() => setShowFavorites(!showFavorites)}
          onShareClick={handleShareClick}
          onHistoryClick={() => setShowHistory(!showHistory)}
          onDarkModeToggle={() => setIsDarkMode(!isDarkMode)}
          onSettingsClick={() => {
            setSettingsInitialTab('adjust');
            setShowSettingsPanel(!showSettingsPanel);
          }}
          isDarkMode={isDarkMode}
          isFavorited={isFavorited(
            useLayerMode
              ? {
                  isLayerMode: true,
                  layers: layers.map((layer) => ({
                    type: layer.type,
                    angle: layer.angle,
                    radialShape: layer.radialShape,
                    radialPosition: layer.radialPosition,
                    colorStops: layer.colorStops,
                    visible: layer.visible,
                    opacity: layer.opacity,
                    blendMode: layer.blendMode,
                  })),
                }
              : {
                  isLayerMode: false,
                  type: gradientType,
                  angle,
                  radialShape,
                  radialPosition,
                  colorStops,
                }
          )}
        />
      </header>

      {/* 設定パネル（折りたたみ式） */}
      <SettingsPanel
        isOpen={showSettingsPanel}
        onClose={() => setShowSettingsPanel(false)}
        isDarkMode={isDarkMode}
        gradientConfig={gradientConfig}
        displayFormat={displayFormat}
        onDisplayFormatChange={setDisplayFormat}
        onColorAdjust={handleColorAdjust}
        onColorReset={handleColorReset}
        onImportGradient={handleImportGradient}
        onApplyHarmony={handleApplyHarmony}
        initialTab={settingsInitialTab}
      />

      {/* メインコンテンツ：上下分割 */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* 上部：コントロールエリア */}
        <div className={`flex-shrink-0 overflow-y-auto border-b transition-all duration-300 ${
          isDarkMode
            ? 'border-gray-700 bg-gray-800'
            : 'border-gray-200 bg-white'
        }`}>
          <div className="px-4 py-4 md:px-6 md:py-6">
            {/* 2カラムレイアウト */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* 左カラム：ランダムボタン + カラーストップ + 履歴 + お気に入り */}
              <div className="space-y-4">
                {/* モード切り替え＆ランダムボタン */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleRandomGradient}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      isDarkMode
                        ? 'bg-slate-600 text-white hover:bg-slate-500'
                        : 'bg-gray-800 text-white hover:bg-gray-700'
                    }`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="16 3 21 3 21 8" />
                      <line x1="4" y1="20" x2="21" y2="3" />
                      <polyline points="21 16 21 21 16 21" />
                      <line x1="15" y1="15" x2="21" y2="21" />
                      <line x1="4" y1="4" x2="9" y2="9" />
                    </svg>
                    ランダム
                  </button>
                  <button
                    onClick={() => setUseLayerMode(!useLayerMode)}
                    className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      useLayerMode
                        ? isDarkMode
                          ? 'bg-blue-600 text-white hover:bg-blue-500'
                          : 'bg-blue-600 text-white hover:bg-blue-500'
                        : isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 17 12 22 22 17" />
                      <polyline points="2 12 12 17 22 12" />
                    </svg>
                    レイヤー
                  </button>
                </div>

                {/* レイヤーパネル */}
                {useLayerMode && (
                  <GradientLayerPanel
                    layers={layers}
                    activeLayerId={activeLayerId}
                    onSelectLayer={setActiveLayerId}
                    onAddLayer={addLayer}
                    onRemoveLayer={removeLayer}
                    onUpdateLayer={updateLayer}
                    onDuplicateLayer={duplicateLayer}
                    onMoveLayer={moveLayer}
                    onToggleVisibility={toggleVisibility}
                    isDarkMode={isDarkMode}
                    canAddLayer={canAddLayer}
                    maxLayers={maxLayers}
                  />
                )}

                <ColorStopList
                  colorStops={currentColorStops}
                  onChange={handleColorStopsChange}
                  isDarkMode={isDarkMode}
                  displayFormat={displayFormat}
                  onReverse={handleReverseColors}
                  onDistribute={handleDistributeColors}
                  onSavePreset={useLayerMode ? null : handleSavePreset}
                  useCompactMode={useLayerMode}
                />
              </div>

              {/* 右カラム：基本設定（常に表示） */}
              <div className="space-y-4">
                <GradientTypeSelector
                  value={currentGradientType}
                  onChange={handleGradientTypeChange}
                  isDarkMode={isDarkMode}
                />

                {(currentGradientType === 'linear' || currentGradientType === 'conic' || currentGradientType === 'repeating-linear' || currentGradientType === 'repeating-conic') && (
                  <DirectionPicker angle={currentAngle} onAngleChange={handleAngleChange} isDarkMode={isDarkMode} />
                )}

                {/* 繰り返しサイズスライダー */}
                {currentGradientType.startsWith('repeating-') && (
                  <div className={`rounded-lg border p-3 ${
                    isDarkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'
                  }`}>
                    <div className="flex items-center gap-4">
                      <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        繰り返しサイズ
                      </span>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={repeatSize}
                        onChange={(e) => setRepeatSize(Number(e.target.value))}
                        className={`flex-1 ${isDarkMode ? 'accent-slate-500' : 'accent-gray-800'}`}
                      />
                      <span className={`w-12 text-right text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {repeatSize}px
                      </span>
                    </div>
                  </div>
                )}

                <ExportPanel
                  config={gradientConfig}
                  isDarkMode={isDarkMode}
                  displayFormat={displayFormat}
                  layers={layers}
                  useLayerMode={useLayerMode}
                />

                {/* アクションボタン */}
                <button
                  onClick={() => setShowAllSettings(!showAllSettings)}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    isDarkMode
                      ? 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {showAllSettings ? 'プリセット非表示' : 'プリセット表示'}
                </button>

                {/* 展開時のみ表示：プリセット */}
                {showAllSettings && (
                  <div className={`border-t pt-4 ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                    <PresetList
                      onSelect={handlePresetSelect}
                      isDarkMode={isDarkMode}
                      customPresets={customPresets}
                      onRemoveCustomPreset={removePreset}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 下部：プレビューエリア（画面の残り全体を占める） */}
        <div className="relative flex-1">
          <GradientPreview
            gradient={gradientCSS}
            layers={useLayerMode ? layers : null}
          />
        </div>
      </div>

      {/* モーダル */}
      <GradientHistory
        history={history}
        onSelect={handleHistorySelect}
        onRemove={removeFromHistory}
        onClear={clearHistory}
        isDarkMode={isDarkMode}
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
      />
      <FavoritesList
        favorites={favorites}
        onSelect={handleFavoriteSelect}
        onRemove={removeFromFavorites}
        onUpdateName={updateFavoriteName}
        isDarkMode={isDarkMode}
        isOpen={showFavorites}
        onClose={() => setShowFavorites(false)}
      />
    </div>
  );
}

export default App;
