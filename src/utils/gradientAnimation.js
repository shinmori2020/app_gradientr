/**
 * Generate CSS animation code for gradients
 */

// Rotate gradient angle animation
export const generateRotateAnimation = (config, duration = 3, direction = 'clockwise') => {
  const { type, colorStops, radialShape, radialPosition } = config;
  const stops = colorStops.map((s) => `${s.color} ${s.position}%`).join(', ');
  const directionMultiplier = direction === 'clockwise' ? 1 : -1;

  if (type === 'linear') {
    return `.gradient-rotate {
  background: linear-gradient(0deg, ${stops});
  animation: gradient-rotate ${duration}s linear infinite;
}

@keyframes gradient-rotate {
  from {
    background: linear-gradient(0deg, ${stops});
  }
  to {
    background: linear-gradient(${360 * directionMultiplier}deg, ${stops});
  }
}`;
  }

  if (type === 'conic') {
    const pos = radialPosition || 'center';
    return `.gradient-rotate {
  background: conic-gradient(from 0deg at ${pos}, ${stops});
  animation: gradient-rotate ${duration}s linear infinite;
}

@keyframes gradient-rotate {
  from {
    background: conic-gradient(from 0deg at ${pos}, ${stops});
  }
  to {
    background: conic-gradient(from ${360 * directionMultiplier}deg at ${pos}, ${stops});
  }
}`;
  }

  return '/* Rotation animation is only available for linear and conic gradients */';
};

// Color shift animation (hue rotation)
export const generateColorShiftAnimation = (config, duration = 5) => {
  const { type, angle, colorStops, radialShape, radialPosition } = config;
  const stops = colorStops.map((s) => `${s.color} ${s.position}%`).join(', ');

  let gradientBase = '';
  if (type === 'linear') {
    gradientBase = `linear-gradient(${angle}deg, ${stops})`;
  } else if (type === 'radial') {
    gradientBase = `radial-gradient(${radialShape} at ${radialPosition}, ${stops})`;
  } else if (type === 'conic') {
    const pos = radialPosition || 'center';
    gradientBase = `conic-gradient(from ${angle}deg at ${pos}, ${stops})`;
  }

  return `.gradient-color-shift {
  background: ${gradientBase};
  animation: gradient-color-shift ${duration}s ease-in-out infinite;
  filter: hue-rotate(0deg);
}

@keyframes gradient-color-shift {
  0%, 100% {
    filter: hue-rotate(0deg);
  }
  50% {
    filter: hue-rotate(180deg);
  }
}`;
};

// Background position animation (moving gradient)
export const generateMoveAnimation = (config, duration = 3, direction = 'horizontal') => {
  const { type, angle, colorStops, radialShape, radialPosition } = config;
  const stops = colorStops.map((s) => `${s.color} ${s.position}%`).join(', ');

  let gradientBase = '';
  if (type === 'linear') {
    gradientBase = `linear-gradient(${angle}deg, ${stops})`;
  } else if (type === 'radial') {
    gradientBase = `radial-gradient(${radialShape} at ${radialPosition}, ${stops})`;
  } else if (type === 'conic') {
    const pos = radialPosition || 'center';
    gradientBase = `conic-gradient(from ${angle}deg at ${pos}, ${stops})`;
  }

  const bgSize = direction === 'horizontal' ? '200% 100%' : '100% 200%';
  const fromPos = direction === 'horizontal' ? '0% 50%' : '50% 0%';
  const toPos = direction === 'horizontal' ? '100% 50%' : '50% 100%';

  return `.gradient-move {
  background: ${gradientBase};
  background-size: ${bgSize};
  animation: gradient-move ${duration}s ease infinite;
}

@keyframes gradient-move {
  0%, 100% {
    background-position: ${fromPos};
  }
  50% {
    background-position: ${toPos};
  }
}`;
};

// Pulse animation (opacity)
export const generatePulseAnimation = (config, duration = 2) => {
  const { type, angle, colorStops, radialShape, radialPosition } = config;
  const stops = colorStops.map((s) => `${s.color} ${s.position}%`).join(', ');

  let gradientBase = '';
  if (type === 'linear') {
    gradientBase = `linear-gradient(${angle}deg, ${stops})`;
  } else if (type === 'radial') {
    gradientBase = `radial-gradient(${radialShape} at ${radialPosition}, ${stops})`;
  } else if (type === 'conic') {
    const pos = radialPosition || 'center';
    gradientBase = `conic-gradient(from ${angle}deg at ${pos}, ${stops})`;
  }

  return `.gradient-pulse {
  background: ${gradientBase};
  animation: gradient-pulse ${duration}s ease-in-out infinite;
}

@keyframes gradient-pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}`;
};

// Get all animation types
export const ANIMATION_TYPES = [
  { value: 'rotate', label: '回転', generator: generateRotateAnimation },
  { value: 'colorShift', label: '色相シフト', generator: generateColorShiftAnimation },
  { value: 'move', label: '移動', generator: generateMoveAnimation },
  { value: 'pulse', label: 'パルス', generator: generatePulseAnimation },
];
