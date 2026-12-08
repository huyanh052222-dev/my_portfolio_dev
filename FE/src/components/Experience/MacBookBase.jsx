import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createRoundedRectShape, LAPTOP_DIMS } from './laptopGeometry';
import {
  buildKeyboardLayout,
  createKeyboardTextures,
  createSpeakerGrilleTexture,
  KEYBOARD_DECK_DIMS,
} from './keyboardTexture';

/**
 * Physically proportioned MacBook Pro-inspired aluminum base chassis:
 * - Anodized Space-Gray/Silver aluminum body with visible chamfered edges & lip separation
 * - Recessed matte-black keyboard deck with individual 3D keys, readable legends & soft white backlight
 * - Flanking micro-perforated speaker grilles
 * - Proportional chamfered Force Touch glass trackpad
 * - Subtle side USB-C / MagSafe / HDMI port recesses and rear hinge clutch barrel
 */
export function MacBookBase({
  aluminumMaterial,
  edgeAccentMaterial,
  darkMetalMaterial,
}) {
  const keysMeshRef = useRef(null);

  const keyLayout = useMemo(() => buildKeyboardLayout(), []);

  const { diffuseTexture, emissiveTexture } = useMemo(
    () => createKeyboardTextures(keyLayout),
    [keyLayout]
  );

  const speakerTexture = useMemo(() => createSpeakerGrilleTexture(), []);

  // Main beveled aluminum lower chassis
  const baseGeometry = useMemo(() => {
    const shape = createRoundedRectShape(
      LAPTOP_DIMS.width,
      LAPTOP_DIMS.depth,
      LAPTOP_DIMS.cornerRadius
    );
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: LAPTOP_DIMS.baseHeight - 0.032,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 20,
    });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, LAPTOP_DIMS.baseHeight / 2 - 0.016, 0);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Subtle machined perimeter rim ring emphasizing the aluminum chamfer
  const rimGeometry = useMemo(() => {
    const outer = createRoundedRectShape(
      LAPTOP_DIMS.width + 0.004,
      LAPTOP_DIMS.depth + 0.004,
      LAPTOP_DIMS.cornerRadius + 0.002
    );
    const inner = createRoundedRectShape(
      LAPTOP_DIMS.width - 0.036,
      LAPTOP_DIMS.depth - 0.036,
      LAPTOP_DIMS.cornerRadius - 0.016
    );
    outer.holes.push(inner);
    const geo = new THREE.ShapeGeometry(outer, 18);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const trackpadOutlineGeometry = useMemo(() => {
    const shape = createRoundedRectShape(1.26, 0.805, 0.062);
    const geo = new THREE.ShapeGeometry(shape, 14);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const trackpadGeometry = useMemo(() => {
    const shape = createRoundedRectShape(1.235, 0.78, 0.056);
    const geo = new THREE.ShapeGeometry(shape, 14);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const keyBoxGeometry = useMemo(() => new THREE.BoxGeometry(1, 0.016, 1), []);

  const keySideMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#171b22',
        roughness: 0.48,
        metalness: 0.22,
      }),
    []
  );

  const trackpadBorderMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#323946',
        roughness: 0.3,
        metalness: 0.72,
      }),
    []
  );

  // Satin Space Black glass Force Touch trackpad distinguishable from anodized palm rest
  const trackpadMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#0e1116',
        roughness: 0.22,
        metalness: 0.48,
        clearcoat: 0.45,
        clearcoatRoughness: 0.24,
        envMapIntensity: 0.7,
      }),
    []
  );

  const wellMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0b0d12',
        roughness: 0.62,
        metalness: 0.24,
      }),
    []
  );

  const speakerMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: speakerTexture,
        color: '#2c3240',
        roughness: 0.42,
        metalness: 0.68,
      }),
    [speakerTexture]
  );

  useEffect(() => {
    const instanced = keysMeshRef.current;
    if (!instanced) return;

    const dummy = new THREE.Object3D();
    const topY = LAPTOP_DIMS.baseHeight / 2;
    keyLayout.forEach((key, idx) => {
      dummy.position.set(key.x, topY + 0.002, key.z);
      dummy.scale.set(key.w * 0.96, 1, key.d * 0.96);
      dummy.updateMatrix();
      instanced.setMatrixAt(idx, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
  }, [keyLayout]);

  useEffect(() => {
    return () => {
      diffuseTexture.dispose();
      emissiveTexture.dispose();
      speakerTexture.dispose();
      baseGeometry.dispose();
      rimGeometry.dispose();
      trackpadOutlineGeometry.dispose();
      trackpadGeometry.dispose();
      keyBoxGeometry.dispose();
      keySideMaterial.dispose();
      trackpadBorderMaterial.dispose();
      trackpadMaterial.dispose();
      wellMaterial.dispose();
      speakerMaterial.dispose();
    };
  }, [
    diffuseTexture,
    emissiveTexture,
    speakerTexture,
    baseGeometry,
    rimGeometry,
    trackpadOutlineGeometry,
    trackpadGeometry,
    keyBoxGeometry,
    keySideMaterial,
    trackpadBorderMaterial,
    trackpadMaterial,
    wellMaterial,
    speakerMaterial,
  ]);

  const topY = LAPTOP_DIMS.baseHeight / 2;
  const sideX = LAPTOP_DIMS.width / 2 + 0.014;

  return (
    <group name="macbook-base">
      {/* Main Space Black aluminum unibody chassis */}
      <mesh
        geometry={baseGeometry}
        material={aluminumMaterial}
        castShadow
        receiveShadow
      />

      {/* Machined top-edge metallic bevel highlight */}
      <mesh
        position={[0, topY + 0.0008, 0]}
        geometry={rimGeometry}
        material={edgeAccentMaterial}
      />

      {/* Recessed dark anodized keyboard well */}
      <mesh
        position={[0, topY - 0.001, KEYBOARD_DECK_DIMS.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry
          args={[
            KEYBOARD_DECK_DIMS.width + 0.045,
            KEYBOARD_DECK_DIMS.depth + 0.035,
          ]}
        />
        <meshStandardMaterial
          color="#0c0e13"
          emissive="#e2ecff"
          emissiveMap={emissiveTexture}
          emissiveIntensity={0}
          roughness={0.58}
          metalness={0.2}
        />
      </mesh>

      {/* Physical 3D instanced keycap bodies */}
      <instancedMesh
        ref={keysMeshRef}
        args={[keyBoxGeometry, keySideMaterial, keyLayout.length]}
      />

      {/* Crisp keycap legends & restrained white perimeter backlighting */}
      <mesh
        position={[0, topY + 0.0105, KEYBOARD_DECK_DIMS.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry
          args={[KEYBOARD_DECK_DIMS.width, KEYBOARD_DECK_DIMS.depth]}
        />
        <meshStandardMaterial
          map={diffuseTexture}
          emissive="#eef4ff"
          emissiveMap={emissiveTexture}
          emissiveIntensity={0.78}
          roughness={0.44}
          metalness={0.18}
        />
      </mesh>

      {/* Flanking micro-perforated speaker grilles */}
      <mesh
        position={[-1.44, topY + 0.0015, KEYBOARD_DECK_DIMS.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={speakerMaterial}
      >
        <planeGeometry args={[0.21, 0.98]} />
      </mesh>
      <mesh
        position={[1.44, topY + 0.0015, KEYBOARD_DECK_DIMS.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={speakerMaterial}
      >
        <planeGeometry args={[0.21, 0.98]} />
      </mesh>

      {/* Force Touch glass trackpad with recessed hairline perimeter */}
      <mesh
        position={[0, topY + 0.0012, 0.64]}
        geometry={trackpadOutlineGeometry}
        material={trackpadBorderMaterial}
      />
      <mesh
        position={[0, topY + 0.0024, 0.64]}
        geometry={trackpadGeometry}
        material={trackpadMaterial}
      />

      {/* Iconic front thumb-opening lip recess */}
      <mesh
        position={[0, topY - 0.006, LAPTOP_DIMS.depth / 2 + 0.002]}
        material={darkMetalMaterial}
      >
        <boxGeometry args={[0.58, 0.024, 0.032]} />
      </mesh>

      {/* Side I/O port details (left: MagSafe + 2x Thunderbolt + audio; right: HDMI + Thunderbolt + SD) */}
      <mesh position={[-sideX, 0.004, -0.68]} material={darkMetalMaterial}>
        <boxGeometry args={[0.012, 0.024, 0.14]} />
      </mesh>
      <mesh position={[-sideX, 0.004, -0.44]} material={darkMetalMaterial}>
        <boxGeometry args={[0.012, 0.018, 0.09]} />
      </mesh>
      <mesh position={[-sideX, 0.004, -0.28]} material={darkMetalMaterial}>
        <boxGeometry args={[0.012, 0.018, 0.09]} />
      </mesh>
      <mesh position={[sideX, 0.004, -0.64]} material={darkMetalMaterial}>
        <boxGeometry args={[0.012, 0.022, 0.14]} />
      </mesh>
      <mesh position={[sideX, 0.004, -0.42]} material={darkMetalMaterial}>
        <boxGeometry args={[0.012, 0.018, 0.09]} />
      </mesh>
      <mesh position={[sideX, 0.004, -0.18]} material={darkMetalMaterial}>
        <boxGeometry args={[0.012, 0.016, 0.2]} />
      </mesh>

      {/* Rear hinge clutch barrel & dark hinge slot separating lid and base */}
      <mesh
        position={[0, topY + 0.008, LAPTOP_DIMS.hingeZ - 0.01]}
        material={darkMetalMaterial}
      >
        <boxGeometry args={[2.42, 0.026, 0.09]} />
      </mesh>
      <mesh
        position={[0, LAPTOP_DIMS.hingeY - 0.006, LAPTOP_DIMS.hingeZ]}
        rotation={[0, 0, Math.PI / 2]}
        material={darkMetalMaterial}
      >
        <cylinderGeometry args={[0.028, 0.028, 2.34, 24]} />
      </mesh>

      {/* Subtle rubberized bottom feet */}
      {[
        [-1.34, -0.056, -0.86],
        [1.34, -0.056, -0.86],
        [-1.34, -0.056, 0.86],
        [1.34, -0.056, 0.86],
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]} material={wellMaterial}>
          <cylinderGeometry args={[0.095, 0.095, 0.016, 18]} />
        </mesh>
      ))}
    </group>
  );
}
