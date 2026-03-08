import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState } from '../App';

interface TreeParticlesProps {
  morphState: TreeMorphState;
}

const PARTICLE_COUNT = 30000;
const TREE_HEIGHT = 8;
const TREE_RADIUS = 3.5;
const SCATTER_RADIUS = 12;

const vertexShader = `
  attribute float randomSeed;
  varying vec3 vColor;
  varying float vSeed;
  void main() {
    vColor = color;
    vSeed = randomSeed;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (8.0 + randomSeed * 15.0) * (1.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vSeed;
  uniform float time;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float twinkle = sin(time * 4.0 + vSeed * 100.0) * 0.5 + 0.5;
    float alpha = (1.0 - dist * 2.0) * (0.5 + twinkle * 0.5);
    vec3 finalColor = vColor * (2.0 + twinkle * 3.0);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function TreeParticles({ morphState }: TreeParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { scatterPositions, treePositions, colors, seeds } = useMemo(() => {
    const sPos = new Float32Array(PARTICLE_COUNT * 3);
    const tPos = new Float32Array(PARTICLE_COUNT * 3);
    const cols = new Float32Array(PARTICLE_COUNT * 3);
    const sds = new Float32Array(PARTICLE_COUNT);

    const color1 = new THREE.Color('#00ff33'); // Neon green
    const color2 = new THREE.Color('#00ff88'); // Bright emerald
    const color3 = new THREE.Color('#00cc44'); // Strong green

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * SCATTER_RADIUS;
      
      sPos[i3] = r * Math.sin(phi) * Math.cos(theta);
      sPos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta) + TREE_HEIGHT / 2;
      sPos[i3 + 2] = r * Math.cos(phi);

      const y = Math.random() * TREE_HEIGHT;
      const radiusAtY = TREE_RADIUS * (1 - y / TREE_HEIGHT);
      const rTree = Math.sqrt(Math.random()) * radiusAtY;
      const angleTree = Math.random() * Math.PI * 2;

      tPos[i3] = rTree * Math.cos(angleTree);
      tPos[i3 + 1] = y;
      tPos[i3 + 2] = rTree * Math.sin(angleTree);

      const randColor = Math.random();
      let c = color1;
      if (randColor > 0.66) c = color2;
      else if (randColor > 0.33) c = color3;

      cols[i3] = c.r + (Math.random() - 0.5) * 0.05;
      cols[i3 + 1] = c.g + (Math.random() - 0.5) * 0.05;
      cols[i3 + 2] = c.b + (Math.random() - 0.5) * 0.05;

      sds[i] = Math.random();
    }

    return { scatterPositions: sPos, treePositions: tPos, colors: cols, seeds: sds };
  }, []);

  const progress = useRef(morphState === 'TREE_SHAPE' ? 1 : 0);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    if (materialRef.current) {
      materialRef.current.uniforms.time.value = state.clock.elapsedTime;
    }

    const targetProgress = morphState === 'TREE_SHAPE' ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, targetProgress, 4, delta);

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      const sx = scatterPositions[i3];
      const sy = scatterPositions[i3 + 1];
      const sz = scatterPositions[i3 + 2];

      const tx = treePositions[i3];
      const ty = treePositions[i3 + 1];
      const tz = treePositions[i3 + 2];

      let x = THREE.MathUtils.lerp(sx, tx, progress.current);
      let y = THREE.MathUtils.lerp(sy, ty, progress.current);
      let z = THREE.MathUtils.lerp(sz, tz, progress.current);

      if (progress.current < 0.99) {
        const floatAmt = 1 - progress.current;
        x += Math.sin(time * 0.5 + i) * 0.2 * floatAmt;
        y += Math.cos(time * 0.4 + i) * 0.2 * floatAmt;
        z += Math.sin(time * 0.6 + i) * 0.2 * floatAmt;
      }

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={scatterPositions.slice()}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-randomSeed"
          count={PARTICLE_COUNT}
          array={seeds}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{ time: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors
      />
    </points>
  );
}
