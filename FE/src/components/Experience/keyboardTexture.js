import * as THREE from 'three';

const KEY_ROWS = [
  {
    height: 0.104,
    keys: [
      { label: 'esc', w: 1.45, align: 'left' },
      { label: 'F1', w: 1 },
      { label: 'F2', w: 1 },
      { label: 'F3', w: 1 },
      { label: 'F4', w: 1 },
      { label: 'F5', w: 1 },
      { label: 'F6', w: 1 },
      { label: 'F7', w: 1 },
      { label: 'F8', w: 1 },
      { label: 'F9', w: 1 },
      { label: 'F10', w: 1 },
      { label: 'F11', w: 1 },
      { label: 'F12', w: 1 },
      { type: 'touchid', w: 1.1 },
    ],
  },
  {
    height: 0.142,
    keys: [
      { label: '~', w: 1 },
      { label: '1', w: 1 },
      { label: '2', w: 1 },
      { label: '3', w: 1 },
      { label: '4', w: 1 },
      { label: '5', w: 1 },
      { label: '6', w: 1 },
      { label: '7', w: 1 },
      { label: '8', w: 1 },
      { label: '9', w: 1 },
      { label: '0', w: 1 },
      { label: '-', w: 1 },
      { label: '=', w: 1 },
      { label: 'delete', w: 1.65, align: 'right' },
    ],
  },
  {
    height: 0.142,
    keys: [
      { label: 'tab', w: 1.55, align: 'left' },
      { label: 'Q', w: 1 },
      { label: 'W', w: 1 },
      { label: 'E', w: 1 },
      { label: 'R', w: 1 },
      { label: 'T', w: 1 },
      { label: 'Y', w: 1 },
      { label: 'U', w: 1 },
      { label: 'I', w: 1 },
      { label: 'O', w: 1 },
      { label: 'P', w: 1 },
      { label: '[', w: 1 },
      { label: ']', w: 1 },
      { label: '\\', w: 1.1 },
    ],
  },
  {
    height: 0.142,
    keys: [
      { label: 'caps lock', w: 1.85, align: 'left' },
      { label: 'A', w: 1 },
      { label: 'S', w: 1 },
      { label: 'D', w: 1 },
      { label: 'F', w: 1 },
      { label: 'G', w: 1 },
      { label: 'H', w: 1 },
      { label: 'J', w: 1 },
      { label: 'K', w: 1 },
      { label: 'L', w: 1 },
      { label: ';', w: 1 },
      { label: "'", w: 1 },
      { label: 'return', w: 1.8, align: 'right' },
    ],
  },
  {
    height: 0.142,
    keys: [
      { label: 'shift', w: 2.3, align: 'left' },
      { label: 'Z', w: 1 },
      { label: 'X', w: 1 },
      { label: 'C', w: 1 },
      { label: 'V', w: 1 },
      { label: 'B', w: 1 },
      { label: 'N', w: 1 },
      { label: 'M', w: 1 },
      { label: ',', w: 1 },
      { label: '.', w: 1 },
      { label: '/', w: 1 },
      { label: 'shift', w: 2.35, align: 'right' },
    ],
  },
  {
    height: 0.15,
    keys: [
      { label: 'fn', w: 1.05 },
      { label: 'control', w: 1.05 },
      { label: 'option', w: 1.05 },
      { label: '⌘', w: 1.32 },
      { label: '', w: 5.15 },
      { label: '⌘', w: 1.32 },
      { label: 'option', w: 1.05 },
      // Authentic 4-key inverted-T MacBook arrow cluster (3 horizontal slots, 4 half-height keys)
      { type: 'arrow-left', w: 1.0 },
      { type: 'arrow-up-down', w: 1.0 },
      { type: 'arrow-right', w: 1.0 },
    ],
  },
];

export const KEYBOARD_DECK_DIMS = {
  width: 2.52,
  depth: 1.06,
  centerZ: -0.35,
};

/**
 * Generates physical 3D keycap geometry positions matching the texture layout 1:1,
 * including 4 separate half-height arrow keys arranged in a true inverted-T layout.
 */
export function buildKeyboardLayout() {
  const keys = [];
  const deckWidth = 2.46;
  const startZ = -0.785;
  const rowPitch = 0.172;
  const gap = 0.022;
  const arrowSplitGap = 0.014;

  KEY_ROWS.forEach((row, rowIndex) => {
    const totalWeight = row.keys.reduce((s, k) => s + k.w, 0);
    const totalGaps = (row.keys.length - 1) * gap;
    const unitWidth = (deckWidth - totalGaps) / totalWeight;
    const z = startZ + rowIndex * rowPitch;

    let cursorX = -deckWidth / 2;
    row.keys.forEach((k) => {
      const keyW = k.w * unitWidth;
      const cx = cursorX + keyW / 2;

      if (k.type === 'arrow-left' || k.type === 'arrow-right') {
        // Bottom half-height keycap (classic MacBook inverted-T wings)
        const halfD = (row.height - arrowSplitGap) / 2;
        const bottomZ = z + (row.height - halfD) / 2;
        keys.push({
          x: cx,
          z: bottomZ,
          w: keyW,
          d: halfD,
          arrow: k.type === 'arrow-left' ? 'left' : 'right',
        });
      } else if (k.type === 'arrow-up-down') {
        // Two separate half-height keycaps stacked vertically between left & right
        const halfD = (row.height - arrowSplitGap) / 2;
        const topZ = z - (row.height - halfD) / 2;
        const bottomZ = z + (row.height - halfD) / 2;
        keys.push({
          x: cx,
          z: topZ,
          w: keyW,
          d: halfD,
          arrow: 'up',
        });
        keys.push({
          x: cx,
          z: bottomZ,
          w: keyW,
          d: halfD,
          arrow: 'down',
        });
      } else {
        keys.push({
          x: cx,
          z,
          w: keyW,
          d: row.height,
          label: k.label || '',
          type: k.type || 'key',
          align: k.align || 'center',
        });
      }

      cursorX += keyW + gap;
    });
  });

  return keys;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Draws a subtle, authentic MacBook-style directional chevron legend on an arrow keycap.
 */
function drawArrowLegend(ctx, direction, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  if (direction === 'up') ctx.rotate(-Math.PI / 2);
  else if (direction === 'down') ctx.rotate(Math.PI / 2);
  else if (direction === 'left') ctx.rotate(Math.PI);

  // Clean small precision triangle/chevron pointer (never oversized)
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(size * 0.65, 0);
  ctx.lineTo(-size * 0.45, -size * 0.56);
  ctx.lineTo(-size * 0.45, size * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Generates paired high-res keyboard diffuse (keycaps + legends + shadows) and
 * restrained white backlight emissive textures mapped 1:1 to KEYBOARD_DECK_DIMS.
 */
export function createKeyboardTextures(keys) {
  const W = 2048;
  const H = 860;

  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = W;
  diffuseCanvas.height = H;
  const dCtx = diffuseCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = W;
  emissiveCanvas.height = H;
  const eCtx = emissiveCanvas.getContext('2d');

  // Recessed dark anodized well background
  dCtx.fillStyle = '#0a0c10';
  dCtx.fillRect(0, 0, W, H);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  const deckW = KEYBOARD_DECK_DIMS.width;
  const deckD = KEYBOARD_DECK_DIMS.depth;
  const centerZ = KEYBOARD_DECK_DIMS.centerZ;

  keys.forEach((key) => {
    const px = ((key.x + deckW / 2) / deckW) * W;
    const py = ((key.z - centerZ + deckD / 2) / deckD) * H;
    const kw = (key.w / deckW) * W;
    const kh = (key.d / deckD) * H;
    const rx = px - kw / 2;
    const ry = py - kh / 2;
    const cornerR = key.arrow ? 6 : 9;

    // 1. Subtle white backlight perimeter bleed underneath each individual keycap
    eCtx.save();
    eCtx.shadowColor = 'rgba(235, 242, 255, 0.85)';
    eCtx.shadowBlur = key.arrow ? 8 : 11;
    eCtx.strokeStyle = 'rgba(220, 232, 250, 0.42)';
    eCtx.lineWidth = key.arrow ? 2.2 : 2.8;
    drawRoundedRect(eCtx, rx - 1, ry - 1, kw + 2, kh + 2, cornerR);
    eCtx.stroke();
    eCtx.restore();

    // 2. Soft drop shadow around keycap base on diffuse map
    dCtx.save();
    dCtx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    drawRoundedRect(dCtx, rx - 2, ry + 2.5, kw + 4, kh + 2.5, cornerR);
    dCtx.fill();

    // 3. Keycap body with subtle sculpted top dish shading
    const capGrad = dCtx.createLinearGradient(rx, ry, rx, ry + kh);
    capGrad.addColorStop(0, '#2a303b');
    capGrad.addColorStop(0.5, '#1e232c');
    capGrad.addColorStop(1, '#181c24');
    dCtx.fillStyle = capGrad;
    drawRoundedRect(dCtx, rx, ry, kw, kh, cornerR);
    dCtx.fill();

    // Crisp hairline top edge specular separation
    dCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    dCtx.lineWidth = 1.4;
    drawRoundedRect(dCtx, rx + 0.8, ry + 0.8, kw - 1.6, kh - 1.6, cornerR - 1);
    dCtx.stroke();
    dCtx.restore();

    // 4. Keycap legends: arrow keys, Touch ID sensor ring, or crisp text labels
    if (key.arrow) {
      const glyphSize = Math.min(kw, kh) * 0.24;
      drawArrowLegend(dCtx, key.arrow, px, py, glyphSize, '#d8e1ee');
      drawArrowLegend(
        eCtx,
        key.arrow,
        px,
        py,
        glyphSize,
        'rgba(232, 240, 255, 0.9)'
      );
    } else if (key.type === 'touchid') {
      // Subtle recessed circular Touch ID ring (unlit matte ring like a real MacBook)
      dCtx.save();
      dCtx.beginPath();
      dCtx.arc(px, py, Math.min(kw, kh) * 0.3, 0, Math.PI * 2);
      dCtx.strokeStyle = 'rgba(210, 220, 235, 0.28)';
      dCtx.lineWidth = 2.4;
      dCtx.stroke();
      dCtx.restore();
    } else if (key.label) {
      const isLongWord = key.label.length > 4;
      const isSmallWord = key.label.length > 2;
      const fontSize = isLongWord ? 16 : isSmallWord ? 19 : 27;
      const font = `500 ${fontSize}px "IBM Plex Sans", -apple-system, sans-serif`;

      let tx = px;
      let textAlign = 'center';
      if (key.align === 'left') {
        tx = rx + 16;
        textAlign = 'left';
      } else if (key.align === 'right') {
        tx = rx + kw - 16;
        textAlign = 'right';
      }

      dCtx.font = font;
      dCtx.textAlign = textAlign;
      dCtx.textBaseline = 'middle';
      dCtx.fillStyle = '#dde5f0';
      dCtx.fillText(key.label, tx, py + 1);

      eCtx.font = font;
      eCtx.textAlign = textAlign;
      eCtx.textBaseline = 'middle';
      eCtx.fillStyle = 'rgba(232, 240, 255, 0.92)';
      eCtx.fillText(key.label, tx, py + 1);
    }
  });

  const diffuseTexture = new THREE.CanvasTexture(diffuseCanvas);
  diffuseTexture.colorSpace = THREE.SRGBColorSpace;
  diffuseTexture.anisotropy = 8;
  diffuseTexture.needsUpdate = true;

  const emissiveTexture = new THREE.CanvasTexture(emissiveCanvas);
  emissiveTexture.colorSpace = THREE.SRGBColorSpace;
  emissiveTexture.anisotropy = 8;
  emissiveTexture.needsUpdate = true;

  return { diffuseTexture, emissiveTexture };
}

/**
 * Generates a crisp micro-perforated speaker grille pattern texture.
 */
export function createSpeakerGrilleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#252a34';
  ctx.fillRect(0, 0, 128, 512);

  ctx.fillStyle = '#090b0e';
  for (let y = 12; y < 500; y += 10) {
    for (let x = 14; x < 118; x += 10) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
