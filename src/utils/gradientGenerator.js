/**
 * グラデーションのCSS文字列を生成する
 * @param {Object} config - グラデーション設定
 * @param {'linear'|'radial'|'conic'|'repeating-linear'|'repeating-radial'|'repeating-conic'} config.type - グラデーション種類
 * @param {number} config.angle - 角度（リニア・コニック系）
 * @param {string} config.radialShape - 形状（ラジアル系のみ）
 * @param {string} config.radialPosition - 位置（ラジアル・コニック系）
 * @param {Array} config.colorStops - カラーストップ配列
 * @param {number} config.repeatSize - 繰り返しサイズ（repeating系のみ、デフォルト25）
 * @returns {string} CSS文字列
 */
export const generateGradientCSS = (config) => {
  const repeatSize = config.repeatSize || 25;

  // 繰り返しグラデーション用のストップ生成
  const generateRepeatingStops = (colorStops, size) => {
    return colorStops
      .map((stop) => {
        const pixelPosition = (stop.position / 100) * size;
        return `${stop.color} ${pixelPosition}px`;
      })
      .join(', ');
  };

  // 通常グラデーション用のストップ
  const stops = config.colorStops
    .map((stop) => `${stop.color} ${stop.position}%`)
    .join(', ');

  switch (config.type) {
    case 'linear':
      return `linear-gradient(${config.angle}deg, ${stops})`;

    case 'conic': {
      const position = config.radialPosition || 'center';
      return `conic-gradient(from ${config.angle}deg at ${position}, ${stops})`;
    }

    case 'radial':
      return `radial-gradient(${config.radialShape} at ${config.radialPosition}, ${stops})`;

    case 'repeating-linear': {
      const repeatingStops = generateRepeatingStops(config.colorStops, repeatSize);
      return `repeating-linear-gradient(${config.angle}deg, ${repeatingStops})`;
    }

    case 'repeating-radial': {
      const repeatingStops = generateRepeatingStops(config.colorStops, repeatSize);
      return `repeating-radial-gradient(${config.radialShape} at ${config.radialPosition}, ${repeatingStops})`;
    }

    case 'repeating-conic': {
      // conic用は角度で繰り返し
      const conicStops = config.colorStops
        .map((stop) => {
          const degPosition = (stop.position / 100) * (repeatSize * 3.6); // 360度 / 100 * size
          return `${stop.color} ${degPosition}deg`;
        })
        .join(', ');
      const position = config.radialPosition || 'center';
      return `repeating-conic-gradient(from ${config.angle}deg at ${position}, ${conicStops})`;
    }

    default:
      return `linear-gradient(${config.angle}deg, ${stops})`;
  }
};

/**
 * 複数レイヤーのグラデーションCSSを生成する
 * @param {Array} layers - レイヤー配列
 * @returns {string} CSS background文字列（複数グラデーション）
 */
export const generateLayeredGradientCSS = (layers) => {
  const visibleLayers = layers.filter((layer) => layer.visible);
  if (visibleLayers.length === 0) return 'transparent';

  // 後ろのレイヤーから順に積み重ねる（配列の最後が最背面）
  const gradients = visibleLayers.map((layer) => {
    const gradient = generateGradientCSS({
      type: layer.type,
      angle: layer.angle,
      radialShape: layer.radialShape,
      radialPosition: layer.radialPosition,
      colorStops: layer.colorStops,
      repeatSize: layer.repeatSize,
    });
    return gradient;
  });

  return gradients.join(', ');
};

/**
 * レイヤーごとのスタイルオブジェクトを生成（mix-blend-mode対応）
 * @param {Object} layer - レイヤー設定
 * @returns {Object} CSSスタイルオブジェクト
 */
export const generateLayerStyle = (layer) => {
  const gradient = generateGradientCSS({
    type: layer.type,
    angle: layer.angle,
    radialShape: layer.radialShape,
    radialPosition: layer.radialPosition,
    colorStops: layer.colorStops,
    repeatSize: layer.repeatSize,
  });

  return {
    background: gradient,
    opacity: layer.opacity / 100,
    mixBlendMode: layer.blendMode,
  };
};
