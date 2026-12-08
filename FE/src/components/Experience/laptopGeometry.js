import * as THREE from 'three';

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0, 0).
 */
export function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  return shape;
}

// Physically proportioned MacBook Pro 14"-inspired dimensions (aspect ~1.43:1)
export const LAPTOP_DIMS = {
  width: 3.38,
  depth: 2.34,
  baseHeight: 0.102,
  lidThickness: 0.042,
  cornerRadius: 0.135,
  hingeZ: -1.115,
  hingeY: 0.074,
};

export const SCREEN_DOM_WIDTH = 848;
export const SCREEN_DOM_HEIGHT = 558;
