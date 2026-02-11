import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'gradientr_favorites';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  }, []);

  // Add to favorites
  const addToFavorites = useCallback((gradient, name = '') => {
    const favorite = {
      id: Date.now(),
      name: name || `グラデーション ${Date.now()}`,
      ...gradient,
      timestamp: Date.now(),
    };

    setFavorites((prev) => {
      const newFavorites = [...prev, favorite];

      // Save to localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newFavorites));
      } catch (error) {
        console.error('Failed to save favorite:', error);
      }

      return newFavorites;
    });

    return favorite.id;
  }, []);

  // Remove from favorites
  const removeFromFavorites = useCallback((id) => {
    setFavorites((prev) => {
      const newFavorites = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newFavorites));
      } catch (error) {
        console.error('Failed to update favorites:', error);
      }
      return newFavorites;
    });
  }, []);

  // Update favorite name
  const updateFavoriteName = useCallback((id, name) => {
    setFavorites((prev) => {
      const newFavorites = prev.map((item) =>
        item.id === id ? { ...item, name } : item,
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newFavorites));
      } catch (error) {
        console.error('Failed to update favorite name:', error);
      }
      return newFavorites;
    });
  }, []);

  // Normalize color stops for comparison (remove id)
  const normalizeColorStops = (colorStops) => {
    return colorStops.map(({ color, position }) => ({ color, position }));
  };

  // Check if current gradient is favorited
  const isFavorited = useCallback(
    (gradient) => {
      // Handle layer mode
      if (gradient.isLayerMode && gradient.layers) {
        return favorites.some((fav) => {
          if (!fav.isLayerMode || !fav.layers) return false;
          if (fav.layers.length !== gradient.layers.length) return false;
          return gradient.layers.every((layer, i) => {
            const favLayer = fav.layers[i];
            return (
              layer.type === favLayer.type &&
              layer.angle === favLayer.angle &&
              JSON.stringify(normalizeColorStops(layer.colorStops)) ===
                JSON.stringify(normalizeColorStops(favLayer.colorStops))
            );
          });
        });
      }

      // Handle normal mode
      const normalizedGradient = JSON.stringify({
        type: gradient.type,
        angle: gradient.angle,
        radialShape: gradient.radialShape,
        radialPosition: gradient.radialPosition,
        colorStops: normalizeColorStops(gradient.colorStops),
      });

      return favorites.some(
        (fav) => {
          if (fav.isLayerMode) return false;
          return JSON.stringify({
            type: fav.type,
            angle: fav.angle,
            radialShape: fav.radialShape,
            radialPosition: fav.radialPosition,
            colorStops: normalizeColorStops(fav.colorStops),
          }) === normalizedGradient;
        },
      );
    },
    [favorites],
  );

  return {
    favorites,
    addToFavorites,
    removeFromFavorites,
    updateFavoriteName,
    isFavorited,
  };
};
