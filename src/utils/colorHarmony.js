/**
 * Color harmony generation utilities
 */

// Convert hex to HSL
const hexToHsl = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 0 };

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
      default:
        h = 0;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
};

// Convert HSL to hex
const hslToHex = (h, s, l) => {
  h = ((h % 360) + 360) % 360; // Normalize hue
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else if (h >= 300 && h < 360) {
    r = c; g = 0; b = x;
  }

  const toHex = (n) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

// Generate complementary colors (opposite on color wheel)
export const generateComplementary = (baseColor) => {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(hsl.h + 180, hsl.s, hsl.l),
  ];
};

// Generate analogous colors (adjacent on color wheel)
export const generateAnalogous = (baseColor, spread = 30) => {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex(hsl.h - spread, hsl.s, hsl.l),
    baseColor,
    hslToHex(hsl.h + spread, hsl.s, hsl.l),
  ];
};

// Generate triadic colors (evenly spaced, 120° apart)
export const generateTriadic = (baseColor) => {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(hsl.h + 120, hsl.s, hsl.l),
    hslToHex(hsl.h + 240, hsl.s, hsl.l),
  ];
};

// Generate split-complementary colors
export const generateSplitComplementary = (baseColor) => {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(hsl.h + 150, hsl.s, hsl.l),
    hslToHex(hsl.h + 210, hsl.s, hsl.l),
  ];
};

// Generate tetradic/square colors (4 colors, 90° apart)
export const generateTetradic = (baseColor) => {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(hsl.h + 90, hsl.s, hsl.l),
    hslToHex(hsl.h + 180, hsl.s, hsl.l),
    hslToHex(hsl.h + 270, hsl.s, hsl.l),
  ];
};

// Generate monochromatic colors (same hue, different lightness)
export const generateMonochromatic = (baseColor, count = 4) => {
  const hsl = hexToHsl(baseColor);
  const colors = [];
  const step = 60 / (count - 1);

  for (let i = 0; i < count; i++) {
    const lightness = 20 + step * i;
    colors.push(hslToHex(hsl.h, hsl.s, lightness));
  }

  return colors;
};

// Convert colors array to gradient color stops
export const colorsToGradientStops = (colors) => {
  return colors.map((color, index) => ({
    id: Date.now() + index,
    color,
    position: Math.round((index / (colors.length - 1)) * 100),
  }));
};

// All harmony types
export const HARMONY_TYPES = [
  { value: 'complementary', label: '補色', generator: generateComplementary },
  { value: 'analogous', label: '類似色', generator: generateAnalogous },
  { value: 'triadic', label: 'トライアド', generator: generateTriadic },
  { value: 'splitComplementary', label: '分裂補色', generator: generateSplitComplementary },
  { value: 'tetradic', label: 'テトラード', generator: generateTetradic },
  { value: 'monochromatic', label: 'モノクロマティック', generator: generateMonochromatic },
];
