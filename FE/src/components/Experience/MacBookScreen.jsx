import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  renderScreenCanvas,
  SCREEN_TEX_HEIGHT,
  SCREEN_TEX_WIDTH,
} from './screenCanvasRenderer';

/**
 * 3D reflective display panel inside MacBookLid.
 * Uses a high-resolution (1536x1024) anisotropic CanvasTexture + emissiveMap
 * with balanced glass clearcoat so syntax-highlighted code and browser previews
 * stay vibrant, readable, and realistically lit at angled 3D perspectives.
 */
export function MacBookScreen({
  width = 3.24,
  height = 2.16,
  position = [0, 1.18, 0.028],
  animationStateRef,
}) {
  const materialRef = useRef(null);
  const lastDrawnProgressRef = useRef(-1);
  const { gl } = useThree();

  const screenGeo = useMemo(
    () => new THREE.PlaneGeometry(width, height),
    [width, height]
  );

  const { canvas, ctx, texture } = useMemo(() => {
    const offscreen = document.createElement('canvas');
    offscreen.width = SCREEN_TEX_WIDTH;
    offscreen.height = SCREEN_TEX_HEIGHT;
    const context = offscreen.getContext('2d');

    if (context) {
      renderScreenCanvas(context, 0);
    }

    const tex = new THREE.CanvasTexture(offscreen);
    tex.colorSpace = THREE.SRGBColorSpace;
    // Avoid expensive per-scroll mipmap pyramid regeneration on a 1536x1024 dynamic canvas
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;

    return { canvas: offscreen, ctx: context, texture: tex };
  }, []);

  useEffect(() => {
    const maxAniso = gl?.capabilities?.getMaxAnisotropy?.() || 8;
    texture.anisotropy = Math.min(8, maxAniso);
    texture.needsUpdate = true;
  }, [gl, texture]);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
      texture.dispose();
      canvas.width = 1;
      canvas.height = 1;
    };
  }, [screenGeo, texture, canvas]);

  useFrame(() => {
    const state = animationStateRef?.current;
    if (!state) return;

    const lidOpen = state.lidOpen ?? 0;
    const power = THREE.MathUtils.clamp((lidOpen - 0.06) / 0.22, 0, 1);

    if (materialRef.current) {
      materialRef.current.emissiveIntensity = power * 1.1;
    }

    const screenP = THREE.MathUtils.clamp(state.screenProgress ?? 0, 0, 1);
    if (
      ctx &&
      power > 0.02 &&
      Math.abs(screenP - lastDrawnProgressRef.current) > 0.014
    ) {
      lastDrawnProgressRef.current = screenP;
      renderScreenCanvas(ctx, screenP);
      texture.needsUpdate = true;
    }
  });

  return (
    <group position={position} name="macbook-screen">
      <mesh geometry={screenGeo}>
        <meshPhysicalMaterial
          ref={materialRef}
          map={texture}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0}
          color="#161b26"
          roughness={0.18}
          metalness={0.04}
          clearcoat={0.42}
          clearcoatRoughness={0.14}
          reflectivity={0.55}
        />
      </mesh>
    </group>
  );
}
