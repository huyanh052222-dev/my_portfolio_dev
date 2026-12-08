import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { MacBookBase } from './MacBookBase';
import { MacBookLid } from './MacBookLid';

function createSoftShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.2)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Complete 3D MacBook Pro-inspired assembly with refined Space-Gray aluminum materials,
 * subtle machined edge highlights, physical point lights for realistic metallic bounce
 * (paired with the separate unbounded MacBookAmbientHalo), and a dynamic moving shadow.
 */
export function MacBookModel({ isMobile = false }) {
  // Authentic Apple Space Black anodized aluminum chassis ("đen vũ trụ") — stays deep matte black under daylight
  const aluminumMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#11141a',
        metalness: 0.68,
        roughness: 0.36,
        envMapIntensity: 0.72,
      }),
    []
  );

  // Subtle machined dark-anodized bevel highlight
  const edgeAccentMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#343b48',
        metalness: 0.82,
        roughness: 0.22,
        envMapIntensity: 0.95,
      }),
    []
  );

  const darkMetalMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0a0c10',
        metalness: 0.65,
        roughness: 0.4,
        envMapIntensity: 0.65,
      }),
    []
  );

  const shadowTexture = useMemo(() => createSoftShadowTexture(), []);

  useEffect(() => {
    return () => {
      aluminumMaterial.dispose();
      edgeAccentMaterial.dispose();
      darkMetalMaterial.dispose();
      shadowTexture.dispose();
    };
  }, [aluminumMaterial, edgeAccentMaterial, darkMetalMaterial, shadowTexture]);

  const scale = 0.72 * (isMobile ? 0.64 : 1);

  return (
    <group
      name="macbook-root"
      position={[0, -0.06, 0.04]}
      rotation={[0, 0.092, 0]}
      scale={scale}
    >
      <MacBookBase
        aluminumMaterial={aluminumMaterial}
        edgeAccentMaterial={edgeAccentMaterial}
        darkMetalMaterial={darkMetalMaterial}
      />
      <MacBookLid
        aluminumMaterial={aluminumMaterial}
        edgeAccentMaterial={edgeAccentMaterial}
        darkMetalMaterial={darkMetalMaterial}
      />

      {/* Static soft contact shadow directly beneath the closed laptop */}
      <mesh position={[0, -0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 3.2]} />
        <meshBasicMaterial
          map={shadowTexture}
          transparent
          opacity={0.44}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
