import { generateGradientCSS, generateLayerStyle } from './gradientGenerator';

// Export as CSS
export const exportAsCSS = (config) => {
  const gradient = generateGradientCSS(config);
  return `background: ${gradient};`;
};

// Export as Tailwind CSS (using arbitrary values)
export const exportAsTailwind = (config) => {
  const gradient = generateGradientCSS(config);
  return `bg-[${gradient}]`;
};

// Export as SCSS variable
export const exportAsSCSS = (config) => {
  const gradient = generateGradientCSS(config);
  return `$gradient: ${gradient};`;
};

// Helper: Parse radial position to SVG coordinates
const parseRadialPosition = (position) => {
  const positionMap = {
    'center': { cx: 50, cy: 50 },
    'top': { cx: 50, cy: 0 },
    'bottom': { cx: 50, cy: 100 },
    'left': { cx: 0, cy: 50 },
    'right': { cx: 100, cy: 50 },
    'top left': { cx: 0, cy: 0 },
    'top right': { cx: 100, cy: 0 },
    'bottom left': { cx: 0, cy: 100 },
    'bottom right': { cx: 100, cy: 100 },
  };
  return positionMap[position] || { cx: 50, cy: 50 };
};

// Export as SVG
export const exportAsSVG = (config) => {
  const { colorStops, type, angle, radialShape, radialPosition, repeatSize = 25 } = config;
  const width = 800;
  const height = 600;

  // Generate stops for standard gradients
  const generateStops = (stops) => stops
    .map((stop) => `    <stop offset="${stop.position}%" stop-color="${stop.color}" />`)
    .join('\n');

  // Generate stops for repeating gradients (using spreadMethod="repeat")
  const generateRepeatingStops = (stops, size) => {
    // Scale positions to fit within the repeat size
    const scaleFactor = size / 100;
    return stops
      .map((stop) => `    <stop offset="${(stop.position * scaleFactor).toFixed(1)}%" stop-color="${stop.color}" />`)
      .join('\n');
  };

  if (type === 'linear' || type === 'repeating-linear') {
    // Calculate gradient direction based on angle
    const angleRad = (angle * Math.PI) / 180;
    const x1 = 50 + 50 * Math.cos(angleRad + Math.PI);
    const y1 = 50 + 50 * Math.sin(angleRad + Math.PI);
    const x2 = 50 + 50 * Math.cos(angleRad);
    const y2 = 50 + 50 * Math.sin(angleRad);

    const isRepeating = type === 'repeating-linear';
    const stops = isRepeating
      ? generateRepeatingStops(colorStops, repeatSize)
      : generateStops(colorStops);
    const spreadMethod = isRepeating ? ' spreadMethod="repeat"' : '';

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gradient" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%"${spreadMethod}>
${stops}
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
  }

  if (type === 'radial' || type === 'repeating-radial') {
    const pos = parseRadialPosition(radialPosition);
    const isEllipse = radialShape === 'ellipse';
    const isRepeating = type === 'repeating-radial';

    const stops = isRepeating
      ? generateRepeatingStops(colorStops, repeatSize)
      : generateStops(colorStops);
    const spreadMethod = isRepeating ? ' spreadMethod="repeat"' : '';

    // For ellipse, use different rx/ry
    if (isEllipse) {
      return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="gradient" cx="${pos.cx}%" cy="${pos.cy}%" rx="50%" ry="37.5%"${spreadMethod}>
${stops}
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
    }

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="gradient" cx="${pos.cx}%" cy="${pos.cy}%" r="50%"${spreadMethod}>
${stops}
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
  }

  if (type === 'conic' || type === 'repeating-conic') {
    // SVG doesn't support conic gradients natively
    // We'll create an approximation using multiple slices or use CSS in foreignObject
    const pos = parseRadialPosition(radialPosition || 'center');
    const isRepeating = type === 'repeating-conic';

    // Use foreignObject to embed CSS conic gradient
    const cssGradient = isRepeating
      ? `repeating-conic-gradient(from ${angle}deg at ${pos.cx}% ${pos.cy}%, ${colorStops.map(s => `${s.color} ${(s.position / 100) * (repeatSize * 3.6)}deg`).join(', ')})`
      : `conic-gradient(from ${angle}deg at ${pos.cx}% ${pos.cy}%, ${colorStops.map(s => `${s.color} ${s.position}%`).join(', ')})`;

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Note: Conic gradients require CSS, using foreignObject for compatibility -->
  <foreignObject width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml" style="width: 100%; height: 100%; background: ${cssGradient};"></div>
  </foreignObject>
</svg>`;
  }

  // Fallback to linear
  const stops = generateStops(colorStops);
  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
${stops}
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
};

// Export as image (PNG/JPG) - returns a canvas element
export const exportAsImage = (config, width = 800, height = 600) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const { type, angle, colorStops, radialShape, radialPosition, repeatSize = 25 } = config;

    // Helper to get radial center position
    const getRadialCenter = (position) => {
      const positionMap = {
        'center': { x: width / 2, y: height / 2 },
        'top': { x: width / 2, y: 0 },
        'bottom': { x: width / 2, y: height },
        'left': { x: 0, y: height / 2 },
        'right': { x: width, y: height / 2 },
        'top left': { x: 0, y: 0 },
        'top right': { x: width, y: 0 },
        'bottom left': { x: 0, y: height },
        'bottom right': { x: width, y: height },
      };
      return positionMap[position] || { x: width / 2, y: height / 2 };
    };

    if (type === 'linear' || type === 'repeating-linear') {
      const angleRad = (angle * Math.PI) / 180;
      const x1 = width / 2 + (width / 2) * Math.cos(angleRad + Math.PI);
      const y1 = height / 2 + (height / 2) * Math.sin(angleRad + Math.PI);
      const x2 = width / 2 + (width / 2) * Math.cos(angleRad);
      const y2 = height / 2 + (height / 2) * Math.sin(angleRad);

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      colorStops.forEach((stop) => {
        grad.addColorStop(stop.position / 100, stop.color);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (type === 'radial' || type === 'repeating-radial') {
      const center = getRadialCenter(radialPosition);
      const maxRadius = Math.max(width, height);

      const grad = ctx.createRadialGradient(
        center.x, center.y, 0,
        center.x, center.y, maxRadius / 2
      );
      colorStops.forEach((stop) => {
        grad.addColorStop(stop.position / 100, stop.color);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (type === 'conic' || type === 'repeating-conic') {
      // Canvas API supports conic gradients in modern browsers
      const center = getRadialCenter(radialPosition || 'center');
      const startAngle = (angle - 90) * (Math.PI / 180); // CSS conic starts at top

      if (typeof ctx.createConicGradient === 'function') {
        const grad = ctx.createConicGradient(startAngle, center.x, center.y);
        colorStops.forEach((stop) => {
          grad.addColorStop(stop.position / 100, stop.color);
        });
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Fallback: draw using CSS and html2canvas approach
        const tempDiv = document.createElement('div');
        tempDiv.style.width = `${width}px`;
        tempDiv.style.height = `${height}px`;
        tempDiv.style.background = generateGradientCSS(config);
        tempDiv.style.position = 'fixed';
        tempDiv.style.left = '-9999px';
        document.body.appendChild(tempDiv);

        // Draw a simple approximation using radial gradient as fallback
        const grad = ctx.createRadialGradient(
          center.x, center.y, 0,
          center.x, center.y, Math.max(width, height) / 2
        );
        colorStops.forEach((stop) => {
          grad.addColorStop(stop.position / 100, stop.color);
        });
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        document.body.removeChild(tempDiv);
      }
    } else {
      // Fallback to linear
      const grad = ctx.createLinearGradient(0, 0, width, height);
      colorStops.forEach((stop) => {
        grad.addColorStop(stop.position / 100, stop.color);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    resolve(canvas);
  });
};

// Download image as PNG
export const downloadAsPNG = async (config, filename = 'gradient.png', width = 800, height = 600) => {
  const canvas = await exportAsImage(config, width, height);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
};

// Download image as JPG
export const downloadAsJPG = async (config, filename = 'gradient.jpg', width = 800, height = 600) => {
  const canvas = await exportAsImage(config, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
};

// Download as SVG
export const downloadAsSVG = (config, filename = 'gradient.svg', width = 800, height = 600) => {
  const svg = exportAsSVGWithSize(config, width, height);
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
};

// Export as SVG with custom size
export const exportAsSVGWithSize = (config, width = 800, height = 600) => {
  const { colorStops, type, angle, radialShape, radialPosition } = config;

  const generateStops = (stops) => stops
    .map((stop) => `    <stop offset="${stop.position}%" stop-color="${stop.color}" />`)
    .join('\n');

  if (type === 'linear') {
    const angleRad = (angle * Math.PI) / 180;
    const x1 = 50 + 50 * Math.cos(angleRad + Math.PI);
    const y1 = 50 + 50 * Math.sin(angleRad + Math.PI);
    const x2 = 50 + 50 * Math.cos(angleRad);
    const y2 = 50 + 50 * Math.sin(angleRad);
    const stops = generateStops(colorStops);

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gradient" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">
${stops}
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
  }

  if (type === 'radial') {
    const pos = parseRadialPosition(radialPosition);
    const stops = generateStops(colorStops);

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="gradient" cx="${pos.cx}%" cy="${pos.cy}%" r="50%">
${stops}
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
  }

  if (type === 'conic') {
    const pos = parseRadialPosition(radialPosition || 'center');
    const cssGradient = `conic-gradient(from ${angle}deg at ${pos.cx}% ${pos.cy}%, ${colorStops.map(s => `${s.color} ${s.position}%`).join(', ')})`;

    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <foreignObject width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml" style="width: 100%; height: 100%; background: ${cssGradient};"></div>
  </foreignObject>
</svg>`;
  }

  // Fallback
  const stops = generateStops(colorStops);
  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
${stops}
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#gradient)" />
</svg>`;
};

// ===============================
// Layer Export Functions
// ===============================

// Export layers as CSS
export const exportLayersAsCSS = (layers) => {
  const visibleLayers = layers.filter((layer) => layer.visible);
  if (visibleLayers.length === 0) return '/* No visible layers */';

  // For pure CSS (no mix-blend-mode), we can stack backgrounds
  const backgrounds = visibleLayers.map((layer) => {
    const gradient = generateGradientCSS({
      type: layer.type,
      angle: layer.angle,
      radialShape: layer.radialShape,
      radialPosition: layer.radialPosition,
      colorStops: layer.colorStops,
    });
    return gradient;
  });

  // If all layers use normal blend mode, we can use simple background stacking
  const allNormal = visibleLayers.every((l) => l.blendMode === 'normal' && l.opacity === 100);

  if (allNormal) {
    return `background: ${backgrounds.join(',\n             ')};`;
  }

  // For layers with blend modes, generate HTML structure
  let css = `.gradient-container {\n  position: relative;\n  width: 100%;\n  height: 100%;\n}\n\n`;

  visibleLayers.forEach((layer, index) => {
    const gradient = generateGradientCSS({
      type: layer.type,
      angle: layer.angle,
      radialShape: layer.radialShape,
      radialPosition: layer.radialPosition,
      colorStops: layer.colorStops,
    });
    css += `.gradient-layer-${index + 1} {\n`;
    css += `  position: absolute;\n`;
    css += `  inset: 0;\n`;
    css += `  background: ${gradient};\n`;
    css += `  opacity: ${layer.opacity / 100};\n`;
    if (layer.blendMode !== 'normal') {
      css += `  mix-blend-mode: ${layer.blendMode};\n`;
    }
    css += `}\n\n`;
  });

  return css.trim();
};

// Export layers as image
export const exportLayersAsImage = (layers, width = 800, height = 600) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const visibleLayers = layers.filter((layer) => layer.visible);

    // Draw each layer from bottom to top
    const drawLayer = async (index) => {
      if (index >= visibleLayers.length) {
        resolve(canvas);
        return;
      }

      const layer = visibleLayers[visibleLayers.length - 1 - index]; // Reverse order
      const layerCanvas = await exportAsImage({
        type: layer.type,
        angle: layer.angle,
        radialShape: layer.radialShape,
        radialPosition: layer.radialPosition,
        colorStops: layer.colorStops,
      }, width, height);

      ctx.globalAlpha = layer.opacity / 100;
      ctx.globalCompositeOperation = getCanvasBlendMode(layer.blendMode);
      ctx.drawImage(layerCanvas, 0, 0);

      drawLayer(index + 1);
    };

    // Fill with white background first
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    drawLayer(0);
  });
};

// Map CSS blend modes to Canvas composite operations
const getCanvasBlendMode = (blendMode) => {
  const blendMap = {
    'normal': 'source-over',
    'multiply': 'multiply',
    'screen': 'screen',
    'overlay': 'overlay',
    'darken': 'darken',
    'lighten': 'lighten',
    'color-dodge': 'color-dodge',
    'color-burn': 'color-burn',
    'hard-light': 'hard-light',
    'soft-light': 'soft-light',
    'difference': 'difference',
    'exclusion': 'exclusion',
    'hue': 'hue',
    'saturation': 'saturation',
    'color': 'color',
    'luminosity': 'luminosity',
  };
  return blendMap[blendMode] || 'source-over';
};

// Download layers as PNG
export const downloadLayersAsPNG = async (layers, filename = 'gradient.png', width = 800, height = 600) => {
  const canvas = await exportLayersAsImage(layers, width, height);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
};

// Download layers as JPG
export const downloadLayersAsJPG = async (layers, filename = 'gradient.jpg', width = 800, height = 600) => {
  const canvas = await exportLayersAsImage(layers, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
};

// Export layers as SVG (using foreignObject for blend modes)
export const exportLayersAsSVG = (layers, width = 800, height = 600) => {
  const visibleLayers = layers.filter((layer) => layer.visible);
  if (visibleLayers.length === 0) {
    return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="white" />
</svg>`;
  }

  let layerElements = '';
  visibleLayers.slice().reverse().forEach((layer, index) => {
    const gradient = generateGradientCSS({
      type: layer.type,
      angle: layer.angle,
      radialShape: layer.radialShape,
      radialPosition: layer.radialPosition,
      colorStops: layer.colorStops,
    });

    const style = `width: 100%; height: 100%; background: ${gradient}; opacity: ${layer.opacity / 100}; mix-blend-mode: ${layer.blendMode};`;
    layerElements += `    <div xmlns="http://www.w3.org/1999/xhtml" style="position: absolute; inset: 0; ${style}"></div>\n`;
  });

  return `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <foreignObject width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml" style="position: relative; width: 100%; height: 100%; background: white;">
${layerElements}    </div>
  </foreignObject>
</svg>`;
};

// Download layers as SVG
export const downloadLayersAsSVG = (layers, filename = 'gradient.svg', width = 800, height = 600) => {
  const svg = exportLayersAsSVG(layers, width, height);
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
};
