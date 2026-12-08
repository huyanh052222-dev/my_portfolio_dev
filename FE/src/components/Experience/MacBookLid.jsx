import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createRoundedRectShape, LAPTOP_DIMS } from './laptopGeometry';

/**
 * Subtle bitten-apple inspired procedural silhouette (restrained proportions).
 */
function createAppleInspiredSilhouette() {
  const s = 0.195;

  const body = new THREE.Shape();
  body.moveTo(0 * s, 0.56 * s);
  body.bezierCurveTo(0.24 * s, 0.72 * s, 0.62 * s, 0.68 * s, 0.78 * s, 0.36 * s);
  body.bezierCurveTo(0.5 * s, 0.24 * s, 0.48 * s, -0.22 * s, 0.8 * s, -0.34 * s);
  body.bezierCurveTo(0.68 * s, -0.78 * s, 0.36 * s, -1.04 * s, 0.16 * s, -0.96 * s);
  body.bezierCurveTo(0.06 * s, -0.92 * s, -0.06 * s, -0.92 * s, -0.16 * s, -0.96 * s);
  body.bezierCurveTo(-0.38 * s, -1.04 * s, -0.76 * s, -0.74 * s, -0.84 * s, -0.18 * s);
  body.bezierCurveTo(-0.92 * s, 0.36 * s, -0.56 * s, 0.72 * s, -0.22 * s, 0.68 * s);
  body.bezierCurveTo(-0.1 * s, 0.66 * s, -0.04 * s, 0.58 * s, 0 * s, 0.56 * s);

  const leaf = new THREE.Shape();
  leaf.moveTo(0.04 * s, 0.68 * s);
  leaf.bezierCurveTo(0.04 * s, 0.96 * s, 0.24 * s, 1.18 * s, 0.46 * s, 1.2 * s);
  leaf.bezierCurveTo(0.46 * s, 0.92 * s, 0.28 * s, 0.7 * s, 0.04 * s, 0.68 * s);

  return [body, leaf];
}

const LID_SUNBEAM_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LID_SUNBEAM_FRAGMENT = `
  precision highp float;
  varying vec2 vUv;
  uniform float uIntensity;

  void main() {
    if (uIntensity <= 0.004) discard;

    // Silky cinematic studio sunbeam grazing diagonally from upper-left -> lower-right
    // (mirroring vUv.x since the back face is rotated 180 deg around Y)
    vec2 lidUv = vec2(1.0 - vUv.x, vUv.y);
    float diag = (1.0 - lidUv.x) * 0.78 + lidUv.y * 0.72;

    // High-contrast golden-hour sunbeam grazing diagonally across the Space Black MacBook lid
    float sunBand = smoothstep(0.36, 1.04, diag);
    // Radiant golden key specular hot-spot near upper-left beveled shoulder
    float keySpec = exp(-pow(length(vec2(lidUv.x - 0.20, lidUv.y - 0.82)) * 1.4, 2.0));
    // Crisp golden rim sheen along top & left aluminum edge
    float rimGraze = smoothstep(0.68, 0.98, lidUv.y) * smoothstep(0.86, 0.14, lidUv.x) * 0.54;

    float beam = clamp(sunBand * 0.56 + keySpec * 0.68 + rimGraze, 0.0, 1.0) * uIntensity;
    if (beam <= 0.003) discard;

    // Soft rounded-rect edge mask so the light never bleeds outside the lid corners
    vec2 edge = abs(vUv - 0.5) * 2.0;
    float mask = smoothstep(1.0, 0.93, max(edge.x, edge.y));

    vec3 sunColor = mix(vec3(1.0, 0.72, 0.28), vec3(1.0, 0.92, 0.68), clamp(keySpec * 1.15, 0.0, 1.0));
    gl_FragColor = vec4(sunColor * beam * mask * 0.84, beam * mask * 0.84);
  }
`;

function createLogoHaloTexture() {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  grad.addColorStop(0.35, 'rgba(220, 232, 250, 0.14)');
  grad.addColorStop(1, 'rgba(220, 232, 250, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Thin, precision-beveled aluminum display lid pivoted on the rear hinge:
 * - Slim realistic black glass bezel wrapped by visible metallic aluminum rim
 * - Subtle illuminated apple-inspired lid emblem (modulates by camera facing angle)
 * - Scroll-driven propagating Siri-inspired DisplayPerimeterLight attached to physical bezel
 * - High-resolution colorful developer workspace screen
 */
export function MacBookLid({
  aluminumMaterial,
  edgeAccentMaterial,
  darkMetalMaterial,
}) {
  const lidHeight = LAPTOP_DIMS.depth;

  const lidShellGeometry = useMemo(() => {
    const shape = createRoundedRectShape(
      LAPTOP_DIMS.width,
      lidHeight,
      LAPTOP_DIMS.cornerRadius
    );
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: LAPTOP_DIMS.lidThickness - 0.014,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 4,
      curveSegments: 20,
    });
    geo.translate(0, lidHeight / 2, -(LAPTOP_DIMS.lidThickness - 0.014) / 2);
    geo.computeVertexNormals();
    return geo;
  }, [lidHeight]);

  const lidRimGeometry = useMemo(() => {
    const outer = createRoundedRectShape(
      LAPTOP_DIMS.width - 0.006,
      lidHeight - 0.006,
      LAPTOP_DIMS.cornerRadius - 0.004
    );
    const inner = createRoundedRectShape(
      LAPTOP_DIMS.width - 0.044,
      lidHeight - 0.044,
      LAPTOP_DIMS.cornerRadius - 0.018
    );
    outer.holes.push(inner);
    const geo = new THREE.ShapeGeometry(outer, 18);
    geo.translate(0, lidHeight / 2, 0);
    return geo;
  }, [lidHeight]);

  const bezelGeometry = useMemo(() => {
    const shape = createRoundedRectShape(
      LAPTOP_DIMS.width - 0.04,
      lidHeight - 0.04,
      LAPTOP_DIMS.cornerRadius - 0.016
    );
    const geo = new THREE.ShapeGeometry(shape, 14);
    geo.translate(0, lidHeight / 2, 0);
    return geo;
  }, [lidHeight]);

  const logoGeometry = useMemo(() => {
    const shapes = createAppleInspiredSilhouette();
    return new THREE.ShapeGeometry(shapes, 24);
  }, []);

  const haloTexture = useMemo(() => createLogoHaloTexture(), []);

  const bezelMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#07090d',
        roughness: 0.14,
        metalness: 0.3,
      }),
    []
  );

  const lidSunbeamMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LID_SUNBEAM_VERTEX,
        fragmentShader: LID_SUNBEAM_FRAGMENT,
        uniforms: { uIntensity: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
      }),
    []
  );

  useEffect(() => {
    return () => {
      lidShellGeometry.dispose();
      lidRimGeometry.dispose();
      bezelGeometry.dispose();
      logoGeometry.dispose();
      haloTexture.dispose();
      bezelMaterial.dispose();
      lidSunbeamMaterial.dispose();
    };
  }, [
    lidShellGeometry,
    lidRimGeometry,
    bezelGeometry,
    logoGeometry,
    haloTexture,
    bezelMaterial,
    lidSunbeamMaterial,
  ]);

  const frontZ = LAPTOP_DIMS.lidThickness / 2 + 0.002;
  const backZ = -(LAPTOP_DIMS.lidThickness / 2 + 0.0022);

  return (
    <group
      name="macbook-lid-pivot"
      position={[0, LAPTOP_DIMS.hingeY, LAPTOP_DIMS.hingeZ]}
      rotation={[Math.PI / 2, 0, 0]}
    >
      {/* Anodized Space Black aluminum lid housing */}
      <mesh
        geometry={lidShellGeometry}
        material={aluminumMaterial}
        castShadow
        receiveShadow
      />

      {/* Subtle integrated apple-inspired lid emblem & golden diagonal sunbeam on outer shell */}
      <group
        name="lid-emblem"
        position={[0, lidHeight / 2 + 0.015, backZ]}
        rotation={[0, Math.PI, 0]}
      >
        {/* Diagonal golden sunlight reflection across the upper-left half of the closed lid */}
        <mesh position={[0, -0.015, 0.0002]} material={lidSunbeamMaterial}>
          <planeGeometry args={[LAPTOP_DIMS.width - 0.03, lidHeight - 0.03]} />
        </mesh>

        <mesh geometry={logoGeometry} position={[0, 0, 0.0012]}>
          <meshStandardMaterial
            color="#151312"
            emissive="#f4f8ff"
            emissiveIntensity={0}
            roughness={0.14}
            metalness={0.62}
            side={THREE.FrontSide}
          />
        </mesh>
      </group>

      {/* Machined aluminum bezel perimeter rim */}
      <mesh
        position={[0, 0, frontZ + 0.001]}
        geometry={lidRimGeometry}
        material={edgeAccentMaterial}
      />

      {/* Slim glossy black glass bezel */}
      <mesh
        position={[0, 0, frontZ]}
        geometry={bezelGeometry}
        material={bezelMaterial}
      />

      {/* Subtle top camera notch & webcam dot */}
      <mesh
        position={[0, lidHeight - 0.072, frontZ + 0.005]}
        material={darkMetalMaterial}
      >
        <boxGeometry args={[0.38, 0.062, 0.004]} />
      </mesh>
      <mesh position={[0, lidHeight - 0.072, frontZ + 0.008]}>
        <circleGeometry args={[0.013, 16]} />
        <meshStandardMaterial color="#1a263b" roughness={0.12} metalness={0.8} />
      </mesh>
    </group>
  );
}
