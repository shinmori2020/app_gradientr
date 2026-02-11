import { useState, useCallback, useMemo } from 'react';

const MAX_LAYERS = 10;

const createDefaultLayer = (id) => ({
  id,
  type: 'linear',
  angle: 135,
  radialShape: 'circle',
  radialPosition: 'center',
  colorStops: [
    { id: Date.now(), color: '#ff6b6b', position: 0 },
    { id: Date.now() + 1, color: '#4ecdc4', position: 100 },
  ],
  opacity: 100,
  blendMode: 'normal',
  visible: true,
});

export const useGradientLayers = () => {
  const [layers, setLayers] = useState([createDefaultLayer(1)]);
  const [activeLayerId, setActiveLayerId] = useState(1);

  const activeLayer = useMemo(
    () => layers.find((l) => l.id === activeLayerId) || layers[0],
    [layers, activeLayerId],
  );

  const canAddLayer = layers.length < MAX_LAYERS;

  const addLayer = useCallback(() => {
    if (!canAddLayer) return;
    const newId = Date.now();
    setLayers((prev) => [...prev, createDefaultLayer(newId)]);
    setActiveLayerId(newId);
  }, [canAddLayer]);

  const removeLayer = useCallback((id) => {
    setLayers((prev) => {
      if (prev.length <= 1) return prev;
      const newLayers = prev.filter((l) => l.id !== id);
      return newLayers;
    });
    setActiveLayerId((prevId) => {
      if (prevId === id && layers.length > 1) {
        return layers.find((l) => l.id !== id)?.id || layers[0].id;
      }
      return prevId;
    });
  }, [layers]);

  const updateLayer = useCallback((id, updates) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === id ? { ...layer, ...updates } : layer,
      ),
    );
  }, []);

  const duplicateLayer = useCallback((id) => {
    if (!canAddLayer) return;
    const layer = layers.find((l) => l.id === id);
    if (!layer) return;

    const newId = Date.now();
    const newLayer = {
      ...layer,
      id: newId,
      colorStops: layer.colorStops.map((stop, i) => ({
        ...stop,
        id: Date.now() + i,
      })),
    };
    setLayers((prev) => [...prev, newLayer]);
    setActiveLayerId(newId);
  }, [layers, canAddLayer]);

  const moveLayer = useCallback((id, direction) => {
    setLayers((prev) => {
      const index = prev.findIndex((l) => l.id === id);
      if (index === -1) return prev;

      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newLayers = [...prev];
      [newLayers[index], newLayers[newIndex]] = [newLayers[newIndex], newLayers[index]];
      return newLayers;
    });
  }, []);

  const toggleVisibility = useCallback((id) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === id ? { ...layer, visible: !layer.visible } : layer,
      ),
    );
  }, []);

  // Set layers directly (for restoring from history/favorites)
  const setLayersFromData = useCallback((newLayers) => {
    if (!newLayers || newLayers.length === 0) return;
    const restoredLayers = newLayers.map((layer, index) => ({
      ...layer,
      id: layer.id || Date.now() + index,
      colorStops: layer.colorStops.map((stop, i) => ({
        ...stop,
        id: stop.id || Date.now() + index * 100 + i,
      })),
    }));
    setLayers(restoredLayers);
    setActiveLayerId(restoredLayers[0].id);
  }, []);

  return {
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
    maxLayers: MAX_LAYERS,
  };
};
