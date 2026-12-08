import { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { MacBookModel } from './MacBookModel';
import { DustParticles } from './DustParticles';
import { MacBookAmbientHalo } from './MacBookAmbientHalo';
import { DeskEnvironment } from './DeskEnvironment';
import { WebGLFallback } from './WebGLFallback';
import './MacBookScene.css';

function detectWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallback />;
    }
    return this.props.children;
  }
}

function CameraRig({ animationStateRef, isMobile }) {
  const { camera } = useThree();
  const lookTargetRef = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const state = animationStateRef?.current;
    if (!state) return;

    const damp = Math.min(1, delta * 9);
    const mobileZBoost = isMobile ? 1.45 : 0;

    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      isMobile ? state.camX * 0.25 : state.camX,
      damp
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      state.camY,
      damp
    );
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      state.camZ + mobileZBoost,
      damp
    );

    lookTargetRef.current.x = THREE.MathUtils.lerp(
      lookTargetRef.current.x,
      isMobile ? state.lookX * 0.2 : state.lookX,
      damp
    );
    lookTargetRef.current.y = THREE.MathUtils.lerp(
      lookTargetRef.current.y,
      state.lookY,
      damp
    );
    lookTargetRef.current.z = THREE.MathUtils.lerp(
      lookTargetRef.current.z,
      state.lookZ,
      damp
    );

    camera.lookAt(lookTargetRef.current);
  });

  return null;
}

/**
 * Balanced product-photography 3D studio stage hosting the MacBook Pro model
 * and the interactive atmospheric dust particle field (reusing one WebGL renderer).
 */
export function MacBookScene({
  animationStateRef,
  isVisible = true,
  isMobile = false,
  reducedMotion = false,
}) {
  const [webglReady, setWebglReady] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const pointerRef = useRef({ ndcX: 0, ndcY: 0, active: false });

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  // Pause 3D WebGL render loop automatically whenever the browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibilityChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Track pointer in NDC cleanly without triggering React re-renders
  useEffect(() => {
    if (typeof window === 'undefined' || isMobile) return undefined;

    const handlePointerMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerRef.current.ndcX = (event.clientX / w) * 2 - 1;
      pointerRef.current.ndcY = -((event.clientY / h) * 2 - 1);
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener(
        'pointerleave',
        handlePointerLeave
      );
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, [isMobile]);

  if (!webglReady) {
    return <WebGLFallback />;
  }

  return (
    <div className="macbook-scene" aria-hidden="true">
      <SceneErrorBoundary>
        <Canvas
          shadows
          frameloop={isVisible && !isTabHidden ? 'always' : 'never'}
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 6.55, 0.98], fov: 35, near: 0.1, far: 45 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.18,
          }}
        >
          {/* High-contrast cinematic golden-hour sunlight + rich dark shadows */}
          <ambientLight intensity={0.22} color="#f5e6d0" />
          <hemisphereLight args={['#ffebc2', '#352214', 0.42]} />
          <directionalLight
            castShadow
            position={[-6.2, 5.6, -2.0]}
            intensity={5.4}
            color="#ffbf5e"
            shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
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
          <directionalLight
            position={[5.2, 4.6, 2.8]}
            intensity={0.7}
            color="#ff9f55"
          />
          <directionalLight
            position={[1.8, 4.2, -5.4]}
            intensity={0.5}
            color="#9fc4c0"
          />

          {/* Golden-hour skylight + rich amber rim reflection dome (baked once at lightweight 64px res) */}
          <Environment resolution={64} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.6}
              position={[-6.2, 5.5, -1.8]}
              scale={[7.5, 5.5, 1]}
              rotation={[Math.PI / 3, Math.PI / 4, 0]}
              color="#ffd27a"
            />
            <Lightformer
              form="rect"
              intensity={1.55}
              position={[0, 7.8, 0.8]}
              scale={[11, 5.5, 1]}
              rotation={[Math.PI / 2, 0, 0]}
              color="#fff4e0"
            />
            <Lightformer
              form="rect"
              intensity={1.35}
              position={[6.2, 3.2, 1.5]}
              scale={[5.5, 4.2, 1]}
              rotation={[0, -Math.PI / 2, 0]}
              color="#ffd69a"
            />
            <Lightformer
              form="rect"
              intensity={0.75}
              position={[0, 2.8, -6.5]}
              scale={[12, 3.5, 1]}
              rotation={[0, 0, 0]}
              color="#3a5242"
            />
            <Lightformer
              form="rect"
              intensity={0.5}
              position={[0, -4, 0]}
              scale={[16, 16, 1]}
              rotation={[-Math.PI / 2, 0, 0]}
              color="#7a5a3c"
            />
          </Environment>

          <CameraRig animationStateRef={animationStateRef} isMobile={isMobile} />

          {/* Sunlit 3D wooden desk, coordinate grid, water-vase plants, steaming coffee & ruled notebook */}
          <DeskEnvironment
            animationStateRef={animationStateRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />

          {/* Layer 2: Unbounded soft ambient halo behind MacBook (renderOrder -8, zero plane clipping) */}
          <MacBookAmbientHalo
            animationStateRef={animationStateRef}
            isMobile={isMobile}
          />

          {/* Interactive dark-to-white illuminated dust field behind/around laptop */}
          <DustParticles
            animationStateRef={animationStateRef}
            pointerRef={pointerRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />

          <MacBookModel
            animationStateRef={animationStateRef}
            isMobile={isMobile}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
