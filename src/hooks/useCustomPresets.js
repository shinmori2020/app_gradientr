import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'gradientr_custom_presets';

export const useCustomPresets = () => {
  const [customPresets, setCustomPresets] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCustomPresets(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load custom presets:', error);
    }
  }, []);

  // Save preset
  const savePreset = useCallback((gradient, name = '') => {
    const preset = {
      id: Date.now(),
      name: name || `マイプリセット ${customPresets.length + 1}`,
      type: gradient.type,
      angle: gradient.angle,
      radialShape: gradient.radialShape,
      radialPosition: gradient.radialPosition,
      colorStops: gradient.colorStops,
      timestamp: Date.now(),
    };

    setCustomPresets((prev) => {
      const newPresets = [...prev, preset];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newPresets));
      } catch (error) {
        console.error('Failed to save preset:', error);
      }
      return newPresets;
    });

    return preset.id;
  }, [customPresets.length]);

  // Remove preset
  const removePreset = useCallback((id) => {
    setCustomPresets((prev) => {
      const newPresets = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newPresets));
      } catch (error) {
        console.error('Failed to update presets:', error);
      }
      return newPresets;
    });
  }, []);

  // Update preset name
  const updatePresetName = useCallback((id, name) => {
    setCustomPresets((prev) => {
      const newPresets = prev.map((item) =>
        item.id === id ? { ...item, name } : item,
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newPresets));
      } catch (error) {
        console.error('Failed to update preset name:', error);
      }
      return newPresets;
    });
  }, []);

  return {
    customPresets,
    savePreset,
    removePreset,
    updatePresetName,
  };
};
