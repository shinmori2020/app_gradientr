/**
 * Accessibility check utilities for gradients
 */

// Convert hex to RGB
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
};

// Calculate relative luminance (WCAG 2.1)
const getRelativeLuminance = (rgb) => {
  const sRGB = [rgb.r, rgb.g, rgb.b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
};

// Calculate contrast ratio between two colors
export const getContrastRatio = (color1, color2) => {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  const lum1 = getRelativeLuminance(rgb1);
  const lum2 = getRelativeLuminance(rgb2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
};

// WCAG compliance levels
export const getWCAGLevel = (contrastRatio) => {
  if (contrastRatio >= 7) {
    return { level: 'AAA', label: 'AAA (優秀)', pass: true };
  } else if (contrastRatio >= 4.5) {
    return { level: 'AA', label: 'AA (良好)', pass: true };
  } else if (contrastRatio >= 3) {
    return { level: 'AA-Large', label: 'AA 大文字のみ', pass: true };
  } else {
    return { level: 'Fail', label: '不合格', pass: false };
  }
};

// Check gradient accessibility with white and black text
export const checkGradientAccessibility = (colorStops) => {
  if (!colorStops || colorStops.length === 0) {
    return { white: [], black: [], recommendation: '' };
  }

  const results = {
    white: [],
    black: [],
    minWhiteContrast: Infinity,
    minBlackContrast: Infinity,
    recommendation: '',
  };

  colorStops.forEach((stop) => {
    const whiteContrast = getContrastRatio(stop.color, '#ffffff');
    const blackContrast = getContrastRatio(stop.color, '#000000');

    results.white.push({
      color: stop.color,
      position: stop.position,
      contrast: whiteContrast,
      wcag: getWCAGLevel(whiteContrast),
    });

    results.black.push({
      color: stop.color,
      position: stop.position,
      contrast: blackContrast,
      wcag: getWCAGLevel(blackContrast),
    });

    if (whiteContrast < results.minWhiteContrast) {
      results.minWhiteContrast = whiteContrast;
    }
    if (blackContrast < results.minBlackContrast) {
      results.minBlackContrast = blackContrast;
    }
  });

  // Determine recommendation
  const whiteLevel = getWCAGLevel(results.minWhiteContrast);
  const blackLevel = getWCAGLevel(results.minBlackContrast);

  if (blackLevel.level === 'AAA' || (blackLevel.pass && !whiteLevel.pass)) {
    results.recommendation = 'black';
    results.recommendedTextColor = '#000000';
    results.recommendedLabel = '黒文字を推奨';
  } else if (whiteLevel.level === 'AAA' || (whiteLevel.pass && !blackLevel.pass)) {
    results.recommendation = 'white';
    results.recommendedTextColor = '#ffffff';
    results.recommendedLabel = '白文字を推奨';
  } else if (results.minWhiteContrast > results.minBlackContrast) {
    results.recommendation = 'white';
    results.recommendedTextColor = '#ffffff';
    results.recommendedLabel = '白文字を推奨';
  } else {
    results.recommendation = 'black';
    results.recommendedTextColor = '#000000';
    results.recommendedLabel = '黒文字を推奨';
  }

  return results;
};

// Get average color from gradient
export const getAverageColor = (colorStops) => {
  if (!colorStops || colorStops.length === 0) {
    return '#808080';
  }

  let totalR = 0, totalG = 0, totalB = 0;
  let totalWeight = 0;

  for (let i = 0; i < colorStops.length - 1; i++) {
    const current = colorStops[i];
    const next = colorStops[i + 1];
    const weight = next.position - current.position;

    const rgb1 = hexToRgb(current.color);
    const rgb2 = hexToRgb(next.color);

    totalR += (rgb1.r + rgb2.r) / 2 * weight;
    totalG += (rgb1.g + rgb2.g) / 2 * weight;
    totalB += (rgb1.b + rgb2.b) / 2 * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) {
    const rgb = hexToRgb(colorStops[0].color);
    return `#${rgb.r.toString(16).padStart(2, '0')}${rgb.g.toString(16).padStart(2, '0')}${rgb.b.toString(16).padStart(2, '0')}`;
  }

  const avgR = Math.round(totalR / totalWeight);
  const avgG = Math.round(totalG / totalWeight);
  const avgB = Math.round(totalB / totalWeight);

  return `#${avgR.toString(16).padStart(2, '0')}${avgG.toString(16).padStart(2, '0')}${avgB.toString(16).padStart(2, '0')}`;
};
