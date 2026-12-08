import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { MacBookModel } from './MacBookModel';
import { DeskEnvironment } from './DeskEnvironment';

const CAMERA = { position: [0, 6.55, 0.98], fov: 35, near: 0.1, far: 45 };

/** Renders on demand: mount, resize, and a few settle passes while assets bake. */
function RenderOnce() {
  const invalidate = useThree((s) => s.invalidate);
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);

  useEffect(() => {
    camera.lookAt(0, 0, 0.04);
    camera.updateProjectionMatrix();
    invalidate();
    const raf = requestAnimationFrame(() => invalidate());
    const timers = [120, 400, 1000].map((ms) => setTimeout(invalidate, ms));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [camera, invalidate, width, height]);

  return null;
}

export default function StaticScene({ isMobile = false }) {
  return (
    <Canvas
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={CAMERA}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.22} color="#f5e6d0" />
      <hemisphereLight args={['#ffebc2', '#352214', 0.42]} />
      <directionalLight
        castShadow
        position={[-6.2, 5.6, -2.0]}
        intensity={5.4}
        color="#ffbf5e"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6.2}
        shadow-camera-right={6.2}
        shadow-camera-top={5.2}
        shadow-camera-bottom={-4.2}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-bias={-0.0004}
        shadow-normalBias={0.024}
        shadow-radius={2.5}
      />
      <directionalLight position={[5.2, 4.6, 2.8]} intensity={0.7} color="#ff9f55" />
      <directionalLight position={[1.8, 4.2, -5.4]} intensity={0.5} color="#9fc4c0" />

      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={3.6} position={[-6.2, 5.5, -1.8]} scale={[7.5, 5.5, 1]} rotation={[Math.PI / 3, Math.PI / 4, 0]} color="#ffd27a" />
        <Lightformer form="rect" intensity={1.55} position={[0, 7.8, 0.8]} scale={[11, 5.5, 1]} rotation={[Math.PI / 2, 0, 0]} color="#fff4e0" />
        <Lightformer form="rect" intensity={1.35} position={[6.2, 3.2, 1.5]} scale={[5.5, 4.2, 1]} rotation={[0, -Math.PI / 2, 0]} color="#ffd69a" />
        <Lightformer form="rect" intensity={0.75} position={[0, 2.8, -6.5]} scale={[12, 3.5, 1]} color="#3a5242" />
        <Lightformer form="rect" intensity={0.5} position={[0, -4, 0]} scale={[16, 16, 1]} rotation={[-Math.PI / 2, 0, 0]} color="#7a5a3c" />
      </Environment>

      <DeskEnvironment isMobile={isMobile} />
      <MacBookModel isMobile={isMobile} />
      <RenderOnce />
    </Canvas>
  );
}
