// Color theory utilities for generating harmonious color schemes

const hslToHex = (h, s, l) => {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

const randomInRange = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Soft color schemes - colors that are close to each other (less contrast, easier on eyes)
const COLOR_SCHEMES = {
  // 類似色（隣り合う色相、最も目に優しい）
  analogous: (baseHue) => {
    const shift = randomInRange(15, 30); // Smaller shift for softer transitions
    return [baseHue, (baseHue + shift) % 360, (baseHue + shift * 2) % 360];
  },
  // モノクロマティック（同じ色相、明度違い）
  monochromatic: (baseHue) => {
    return [baseHue, baseHue, baseHue];
  },
  // ソフトアナログ（さらに近い色）
  softAnalogous: (baseHue) => {
    const shift = randomInRange(10, 20);
    return [baseHue, (baseHue + shift) % 360, (baseHue - shift + 360) % 360];
  },
  // パステル調（彩度と明度を調整するスキーム用マーカー）
  pastel: (baseHue) => {
    const shift = randomInRange(20, 40);
    return [baseHue, (baseHue + shift) % 360];
  },
};

export const generateRandomGradient = () => {
  // Choose random color scheme (weighted towards softer schemes)
  const schemes = Object.keys(COLOR_SCHEMES);
  const scheme = schemes[randomInRange(0, schemes.length - 1)];

  // Generate base hue
  const baseHue = randomInRange(0, 360);

  // Get hues based on chosen scheme
  const hues = COLOR_SCHEMES[scheme](baseHue);

  // Generate 2-3 color stops (fewer stops = softer gradients)
  const stopCount = randomInRange(2, 3);
  const selectedHues = hues.slice(0, stopCount);

  // Generate colors with softer saturation and lightness (easier on eyes)
  const colorStops = selectedHues.map((hue, index) => {
    let saturation, lightness;

    if (scheme === 'monochromatic') {
      // モノクロマティック: 同じ色相、明度で変化
      saturation = randomInRange(30, 50);
      lightness = randomInRange(45, 75) + index * 8;
    } else if (scheme === 'pastel') {
      // パステル: 低彩度、高明度
      saturation = randomInRange(25, 45);
      lightness = randomInRange(70, 85);
    } else {
      // 類似色系: 中程度の彩度、適度な明度
      saturation = randomInRange(35, 55);
      lightness = randomInRange(55, 75);
    }

    const color = hslToHex(hue, saturation, lightness);
    const position = Math.round((index / (stopCount - 1)) * 100);

    return {
      id: Date.now() + index,
      color,
      position,
    };
  });

  // Random gradient type: linear (70%) or radial (30%) only
  const rand = Math.random();
  const type = rand < 0.7 ? 'linear' : 'radial';

  // Random angle for linear gradients
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  const angle = angles[randomInRange(0, angles.length - 1)];

  return {
    type,
    angle,
    colorStops,
    scheme,
  };
};
