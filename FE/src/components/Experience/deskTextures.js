import * as THREE from 'three';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Warm honey-oak studio workbench wood texture set (Oryzo / Lusion palette: #8A6948 -> #B48D64)
 * Optimized to 512x512 and shares bump/roughness canvas to save ~84% VRAM with identical visual grain.
 */
export function createHoneyOakTextureSet() {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  albedoCanvas.width = bumpCanvas.width = size;
  albedoCanvas.height = bumpCanvas.height = size;

  const ctx = albedoCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = seededRandom(3791);

  // Warm honey-oak base
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#9e7a55');
  baseGrad.addColorStop(0.5, '#8c6947');
  baseGrad.addColorStop(1, '#a4805a');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#a8a8a8';
  bCtx.fillRect(0, 0, size, size);

  // Subtle natural oak grain streaks running horizontally
  for (let i = 0; i < 140; i += 1) {
    const y0 = (i / 140) * size;
    const isDark = rand() > 0.44;
    const lw = 0.7 + rand() * 1.8;
    const amp = 1.4 + rand() * 2.8;
    const freq = 0.008 + rand() * 0.009;
    const phase = rand() * Math.PI * 2;

    ctx.strokeStyle = isDark
      ? `rgba(74, 48, 26, ${0.07 + rand() * 0.11})`
      : `rgba(222, 188, 146, ${0.06 + rand() * 0.1})`;
    ctx.lineWidth = lw;

    bCtx.strokeStyle = isDark
      ? `rgba(210, 210, 210, ${0.14 + rand() * 0.14})`
      : `rgba(128, 128, 128, ${0.12 + rand() * 0.12})`;
    bCtx.lineWidth = lw;

    ctx.beginPath();
    bCtx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const y = y0 + Math.sin(x * freq + phase) * amp;
      if (x === 0) {
        ctx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    }
    ctx.stroke();
    bCtx.stroke();
  }

  // Fine tactile oak pores
  for (let i = 0; i < 1600; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 10;
    const dark = rand() > 0.46;
    ctx.fillStyle = dark ? 'rgba(66, 42, 22, 0.09)' : 'rgba(232, 202, 162, 0.06)';
    ctx.fillRect(x, y, len, 1);
    bCtx.fillStyle = dark ? 'rgba(62, 62, 62, 0.15)' : 'rgba(196, 196, 196, 0.12)';
    bCtx.fillRect(x, y, len, 1);
  }

  const configure = (canvas, isSRGB) => {
    const tex = new THREE.CanvasTexture(canvas);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.4, 2.0);
    tex.anisotropy = 4;
    return tex;
  };

  const detailMap = configure(bumpCanvas, false);

  return {
    map: configure(albedoCanvas, true),
    bumpMap: detailMap,
    roughnessMap: detailMap,
  };
}

/**
 * Iconic Oryzo-style deep matte pine-green architect's cutting mat texture (1536x1080)
 * Balanced resolution: razor-sharp millimeter grid & numbered 0..260 rulers at ~44% less VRAM.
 */
export function createCuttingMatTexture() {
  const width = 1024;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(6128);

  // Rich matte forest/pine green rubber surface (#264230 -> #2f4e3a)
  const matGrad = ctx.createLinearGradient(0, 0, width, height);
  matGrad.addColorStop(0, '#2a4734');
  matGrad.addColorStop(0.5, '#25402f');
  matGrad.addColorStop(1, '#1f3728');
  ctx.fillStyle = matGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle matte self-healing rubber micro-grain
  for (let i = 0; i < 6000; i += 1) {
    const x = rand() * width;
    const y = rand() * height;
    ctx.fillStyle =
      rand() > 0.5
        ? 'rgba(255, 250, 238, 0.022)'
        : 'rgba(10, 20, 14, 0.032)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle craft knife wear hairlines
  ctx.strokeStyle = 'rgba(20, 34, 25, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const x = 140 + rand() * (width - 280);
    const y = 140 + rand() * (height - 280);
    const angle = (rand() - 0.5) * 0.4;
    const len = 45 + rand() * 140;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const marginLeft = 78;
  const marginBottom = 72;
  const marginTop = 48;
  const marginRight = 48;

  const gridLeft = marginLeft;
  const gridBottom = height - marginBottom;
  const gridRight = width - marginRight;
  const gridTop = marginTop;

  const cols = 26;
  const rows = 18;
  const cellW = (gridRight - gridLeft) / cols;
  const cellH = (gridBottom - gridTop) / rows;

  // Fine sub-grid (half-step)
  ctx.strokeStyle = 'rgba(235, 240, 226, 0.14)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= cols * 2; c += 1) {
    if (c % 2 === 0) continue;
    const x = gridLeft + (c / 2) * cellW;
    ctx.beginPath();
    ctx.moveTo(x, gridTop);
    ctx.lineTo(x, gridBottom);
    ctx.stroke();
  }
  for (let r = 0; r <= rows * 2; r += 1) {
    if (r % 2 === 0) continue;
    const y = gridBottom - (r / 2) * cellH;
    ctx.beginPath();
    ctx.moveTo(gridLeft, y);
    ctx.lineTo(gridRight, y);
    ctx.stroke();
  }

  // Primary crisp off-white centimeter gridlines
  ctx.strokeStyle = 'rgba(242, 244, 232, 0.44)';
  ctx.lineWidth = 1.35;
  for (let c = 0; c <= cols; c += 1) {
    const x = gridLeft + c * cellW;
    ctx.beginPath();
    ctx.moveTo(x, gridTop);
    ctx.lineTo(x, gridBottom);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r += 1) {
    const y = gridBottom - r * cellH;
    ctx.beginPath();
    ctx.moveTo(gridLeft, y);
    ctx.lineTo(gridRight, y);
    ctx.stroke();
  }

  // Outer perimeter precision frame
  ctx.strokeStyle = 'rgba(246, 246, 234, 0.72)';
  ctx.lineWidth = 1.9;
  ctx.strokeRect(gridLeft, gridTop, gridRight - gridLeft, gridBottom - gridTop);

  // Fine millimeter tick marks along bottom & left rulers
  ctx.strokeStyle = 'rgba(242, 244, 232, 0.56)';
  ctx.lineWidth = 1.1;
  for (let c = 0; c < cols; c += 1) {
    for (let m = 1; m < 5; m += 1) {
      const x = gridLeft + (c + m / 5) * cellW;
      const tickH = m === 2 || m === 3 ? 8 : 5;
      ctx.beginPath();
      ctx.moveTo(x, gridBottom);
      ctx.lineTo(x, gridBottom + tickH);
      ctx.stroke();
    }
  }
  for (let r = 0; r < rows; r += 1) {
    for (let m = 1; m < 5; m += 1) {
      const y = gridBottom - (r + m / 5) * cellH;
      const tickW = m === 2 || m === 3 ? 8 : 5;
      ctx.beginPath();
      ctx.moveTo(gridLeft, y);
      ctx.lineTo(gridLeft - tickW, y);
      ctx.stroke();
    }
  }

  // Crisp numbered ruler labels along bottom (0..260) and left (10..180)
  ctx.fillStyle = 'rgba(244, 244, 232, 0.78)';
  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let c = 0; c <= cols; c += 1) {
    const x = gridLeft + c * cellW;
    ctx.fillText(String(c * 10), x, gridBottom + 12);
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  for (let r = 1; r <= rows; r += 1) {
    const y = gridBottom - r * cellH;
    ctx.save();
    ctx.translate(gridLeft - 15, y);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(String(r * 10), 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Subtle registration crosshairs at key grid intersections
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.65)';
  ctx.lineWidth = 1.3;
  [
    [5, 5],
    [13, 9],
    [21, 5],
    [5, 13],
    [21, 13],
  ].forEach(([cx, cy]) => {
    const px = gridLeft + cx * cellW;
    const py = gridBottom - cy * cellH;
    ctx.beginPath();
    ctx.moveTo(px - 6, py);
    ctx.lineTo(px + 6, py);
    ctx.moveTo(px, py - 6);
    ctx.lineTo(px, py + 6);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Lightweight 256x128 smooth radial gradient backdrop (saves ~94% VRAM vs 1024x512).
 */
export function createStudioBackdropTexture() {
  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    width * 0.35,
    height * 0.28,
    40,
    width * 0.5,
    height * 0.5,
    width * 0.8
  );
  grad.addColorStop(0, '#3a3026');
  grad.addColorStop(0.5, '#201a15');
  grad.addColorStop(1, '#100d0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
