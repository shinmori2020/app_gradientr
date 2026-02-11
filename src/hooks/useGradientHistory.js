import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'gradientr_history';
const MAX_HISTORY_ITEMS = 30;

// Normalize color stops for comparison (remove id)
const normalizeColorStops = (colorStops) => {
  return colorStops.map(({ color, position }) => ({ color, position }));
};

// Normalize gradient for comparison
const normalizeGradient = (gradient) => {
  if (gradient.isLayerMode && gradient.layers) {
    return {
      isLayerMode: true,
      layers: gradient.layers.map((layer) => ({
        type: layer.type,
        angle: layer.angle,
        radialShape: layer.radialShape,
        radialPosition: layer.radialPosition,
        colorStops: normalizeColorStops(layer.colorStops),
        visible: layer.visible,
        opacity: layer.opacity,
        blendMode: layer.blendMode,
      })),
    };
  }
  return {
    isLayerMode: false,
    type: gradient.type,
    angle: gradient.angle,
    radialShape: gradient.radialShape,
    radialPosition: gradient.radialPosition,
    colorStops: normalizeColorStops(gradient.colorStops),
  };
};

export const useGradientHistory = () => {
  const [history, setHistory] = useState([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }, []);

  // Save to history
  const saveToHistory = useCallback((gradient) => {
    const historyItem = {
      id: Date.now(),
      ...gradient,
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      // Check if this gradient already exists (compare normalized versions)
      const normalizedNew = JSON.stringify(normalizeGradient(gradient));
      const exists = prev.some(
        (item) => JSON.stringify(normalizeGradient(item)) === normalizedNew
      );

      if (exists) {
        return prev; // Don't add duplicates
      }

      // Add new item to beginning, keep only last MAX_HISTORY_ITEMS
      const newHistory = [historyItem, ...prev].slice(0, MAX_HISTORY_ITEMS);

      // Save to localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
      } catch (error) {
        console.error('Failed to save history:', error);
      }

      return newHistory;
    });
  }, []);

  // Clear all history
  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  }, []);

  // Remove single item from history
  const removeFromHistory = useCallback((id) => {
    setHistory((prev) => {
      const newHistory = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
      } catch (error) {
        console.error('Failed to update history:', error);
      }
      return newHistory;
    });
  }, []);

  return {
    history,
    saveToHistory,
    clearHistory,
    removeFromHistory,
  };
};
