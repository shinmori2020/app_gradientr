import { generateLayerStyle } from '../../utils/gradientGenerator';

const GradientPreview = ({ gradient, layers = null }) => {
  // レイヤーモードの場合
  if (layers && layers.length > 0) {
    const visibleLayers = layers.filter((layer) => layer.visible);

    return (
      <div className="absolute inset-0 h-full w-full">
        {/* 背景（最背面のレイヤーから順に描画） */}
        {visibleLayers.slice().reverse().map((layer, index) => (
          <div
            key={layer.id}
            className="absolute inset-0 h-full w-full"
            style={generateLayerStyle(layer)}
          />
        ))}
      </div>
    );
  }

  // シングルグラデーションモード
  return (
    <div
      className="absolute inset-0 h-full w-full"
      style={{ background: gradient }}
    />
  );
};

export default GradientPreview;
