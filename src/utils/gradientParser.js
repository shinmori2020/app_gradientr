/**
 * Parse CSS gradient string into gradient config
 */

// Parse color and position from gradient stop
const parseColorStop = (stopStr) => {
  const trimmed = stopStr.trim();

  // Match color with optional percentage
  // Supports: #hex, rgb(), rgba(), hsl(), hsla(), named colors
  const hexMatch = trimmed.match(/^(#[0-9a-fA-F]{3,8})\s*(\d+(?:\.\d+)?%)?$/);
  if (hexMatch) {
    return {
      color: hexMatch[1],
      position: hexMatch[2] ? parseFloat(hexMatch[2]) : null,
    };
  }

  // RGB/RGBA
  const rgbMatch = trimmed.match(/^(rgba?\([^)]+\))\s*(\d+(?:\.\d+)?%)?$/);
  if (rgbMatch) {
    return {
      color: rgbToHex(rgbMatch[1]),
      position: rgbMatch[2] ? parseFloat(rgbMatch[2]) : null,
    };
  }

  // HSL/HSLA
  const hslMatch = trimmed.match(/^(hsla?\([^)]+\))\s*(\d+(?:\.\d+)?%)?$/);
  if (hslMatch) {
    return {
      color: hslToHex(hslMatch[1]),
      position: hslMatch[2] ? parseFloat(hslMatch[2]) : null,
    };
  }

  // Named colors with position
  const namedMatch = trimmed.match(/^([a-zA-Z]+)\s*(\d+(?:\.\d+)?%)?$/);
  if (namedMatch) {
    const hexColor = namedColorToHex(namedMatch[1]);
    if (hexColor) {
      return {
        color: hexColor,
        position: namedMatch[2] ? parseFloat(namedMatch[2]) : null,
      };
    }
  }

  return null;
};

// Convert RGB to hex
const rgbToHex = (rgb) => {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return '#000000';

  const r = parseInt(match[1]);
  const g = parseInt(match[2]);
  const b = parseInt(match[3]);

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

// Convert HSL to hex
const hslToHex = (hsl) => {
  const match = hsl.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%/);
  if (!match) return '#000000';

  const h = parseInt(match[1]) / 360;
  const s = parseInt(match[2]) / 100;
  const l = parseInt(match[3]) / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (x) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

// Common named colors to hex
const namedColorToHex = (name) => {
  const colors = {
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    yellow: '#ffff00',
    orange: '#ffa500',
    purple: '#800080',
    pink: '#ffc0cb',
    black: '#000000',
    white: '#ffffff',
    gray: '#808080',
    grey: '#808080',
    cyan: '#00ffff',
    magenta: '#ff00ff',
    lime: '#00ff00',
    navy: '#000080',
    teal: '#008080',
    maroon: '#800000',
    olive: '#808000',
    aqua: '#00ffff',
    fuchsia: '#ff00ff',
    silver: '#c0c0c0',
    transparent: '#00000000',
  };
  return colors[name.toLowerCase()] || null;
};

// Parse linear gradient
const parseLinearGradient = (css) => {
  const match = css.match(/linear-gradient\(\s*(\d+)deg\s*,\s*(.+)\s*\)/);
  if (!match) return null;

  const angle = parseInt(match[1]);
  const stopsStr = match[2];

  // Split by comma, but be careful with colors that contain commas (rgb, hsl)
  const stops = splitColorStops(stopsStr);

  const colorStops = stops
    .map((stop, index) => {
      const parsed = parseColorStop(stop);
      if (!parsed) return null;

      return {
        id: Date.now() + index,
        color: parsed.color,
        position: parsed.position !== null ? parsed.position : (index / (stops.length - 1)) * 100,
      };
    })
    .filter(Boolean);

  if (colorStops.length < 2) return null;

  return {
    type: 'linear',
    angle,
    colorStops,
  };
};

// Parse radial gradient
const parseRadialGradient = (css) => {
  // Match radial-gradient with optional shape and position
  const match = css.match(/radial-gradient\(\s*(circle|ellipse)?\s*(?:at\s+([^,]+))?\s*,?\s*(.+)\s*\)/);
  if (!match) return null;

  const shape = match[1] || 'circle';
  const position = match[2]?.trim() || 'center';
  const stopsStr = match[3];

  const stops = splitColorStops(stopsStr);

  const colorStops = stops
    .map((stop, index) => {
      const parsed = parseColorStop(stop);
      if (!parsed) return null;

      return {
        id: Date.now() + index,
        color: parsed.color,
        position: parsed.position !== null ? parsed.position : (index / (stops.length - 1)) * 100,
      };
    })
    .filter(Boolean);

  if (colorStops.length < 2) return null;

  return {
    type: 'radial',
    radialShape: shape,
    radialPosition: position,
    angle: 0,
    colorStops,
  };
};

// Parse conic gradient
const parseConicGradient = (css) => {
  const match = css.match(/conic-gradient\(\s*(?:from\s+(\d+)deg)?\s*(?:at\s+([^,]+))?\s*,?\s*(.+)\s*\)/);
  if (!match) return null;

  const angle = match[1] ? parseInt(match[1]) : 0;
  const position = match[2]?.trim() || 'center';
  const stopsStr = match[3];

  const stops = splitColorStops(stopsStr);

  const colorStops = stops
    .map((stop, index) => {
      const parsed = parseColorStop(stop);
      if (!parsed) return null;

      return {
        id: Date.now() + index,
        color: parsed.color,
        position: parsed.position !== null ? parsed.position : (index / (stops.length - 1)) * 100,
      };
    })
    .filter(Boolean);

  if (colorStops.length < 2) return null;

  return {
    type: 'conic',
    angle,
    radialPosition: position,
    colorStops,
  };
};

// Split color stops, handling parentheses in colors
const splitColorStops = (str) => {
  const result = [];
  let current = '';
  let parenDepth = 0;

  for (let i = 0; i < str.length; i++) {
    const char = str[i];

    if (char === '(') {
      parenDepth++;
      current += char;
    } else if (char === ')') {
      parenDepth--;
      current += char;
    } else if (char === ',' && parenDepth === 0) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  if (current.trim()) {
    result.push(current.trim());
  }

  return result;
};

// Main parse function
export const parseGradientCSS = (css) => {
  const trimmed = css.trim();

  // Remove "background:" prefix if present
  const cleaned = trimmed.replace(/^background:\s*/i, '').replace(/;$/, '');

  if (cleaned.startsWith('linear-gradient')) {
    return parseLinearGradient(cleaned);
  }

  if (cleaned.startsWith('radial-gradient')) {
    return parseRadialGradient(cleaned);
  }

  if (cleaned.startsWith('conic-gradient')) {
    return parseConicGradient(cleaned);
  }

  return null;
};
