import { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState } from '../App';

interface OrnamentsProps {
  morphState: TreeMorphState;
}

const ORNAMENT_COUNT = 400;
const TREE_HEIGHT = 8;
const TREE_RADIUS = 3.5;
const SCATTER_RADIUS = 15;

export function Ornaments({ morphState }: OrnamentsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const { scatterData, treeData, colors } = useMemo(() => {
    const sData = [];
    const tData = [];
    const cols = [];

    const colorGold = new THREE.Color('#ffd700'); // Pure gold
    const colorSilver = new THREE.Color('#ffffff'); // Pure silver
    const colorAccent = new THREE.Color('#ffea00'); // Bright yellow gold

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      // Scatter Position
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * SCATTER_RADIUS;
      
      const sx = r * Math.sin(phi) * Math.cos(theta);
      const sy = r * Math.sin(phi) * Math.sin(theta) + TREE_HEIGHT / 2;
      const sz = r * Math.cos(phi);
      
      const sRot = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const scale = 0.5 + Math.random() * 0.8;

      sData.push({ pos: new THREE.Vector3(sx, sy, sz), rot: sRot, scale });

      // Tree Position
      const y = Math.random() * TREE_HEIGHT;
      const radiusAtY = TREE_RADIUS * (1 - y / TREE_HEIGHT);
      const rTree = radiusAtY * (0.8 + Math.random() * 0.2);
      const angleTree = Math.random() * Math.PI * 2;

      const tx = rTree * Math.cos(angleTree);
      const ty = y;
      const tz = rTree * Math.sin(angleTree);

      const tRot = new THREE.Euler(0, angleTree, 0);

      tData.push({ pos: new THREE.Vector3(tx, ty, tz), rot: tRot, scale });

      // Color
      const randColor = Math.random();
      let c = colorGold.clone();
      if (randColor > 0.7) c = colorSilver.clone();
      else if (randColor > 0.9) c = colorAccent.clone();

      if (Math.random() > 0.8) {
        c.multiplyScalar(2.0); // Boost for bloom
      }

      cols.push(c);
    }

    return { scatterData: sData, treeData: tData, colors: cols };
  }, []);

  useEffect(() => {
    if (meshRef.current) {
      for (let i = 0; i < ORNAMENT_COUNT; i++) {
        meshRef.current.setColorAt(i, colors[i]);
      }
      meshRef.current.instanceColor!.needsUpdate = true;
    }
  }, [colors]);

  const progress = useRef(morphState === 'TREE_SHAPE' ? 1 : 0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const targetProgress = morphState === 'TREE_SHAPE' ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, targetProgress, 3, delta);
    
    const time = state.clock.elapsedTime;

    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      const s = scatterData[i];
      const t = treeData[i];

      const p = progress.current;
      
      const easeP = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

      let x = THREE.MathUtils.lerp(s.pos.x, t.pos.x, easeP);
      let y = THREE.MathUtils.lerp(s.pos.y, t.pos.y, easeP);
      let z = THREE.MathUtils.lerp(s.pos.z, t.pos.z, easeP);

      if (p < 0.99) {
        const floatAmt = 1 - p;
        x += Math.sin(time * 0.3 + i) * 0.5 * floatAmt;
        y += Math.cos(time * 0.2 + i) * 0.5 * floatAmt;
        z += Math.sin(time * 0.4 + i) * 0.5 * floatAmt;
      }

      dummy.position.set(x, y, z);
      
      const q1 = new THREE.Quaternion().setFromEuler(s.rot);
      const q2 = new THREE.Quaternion().setFromEuler(t.rot);
      dummy.quaternion.slerpQuaternions(q1, q2, easeP);
      
      if (p < 0.99) {
        dummy.rotateX(time * 0.5 * (i % 2 === 0 ? 1 : -1));
        dummy.rotateY(time * 0.3 * (i % 3 === 0 ? 1 : -1));
      }

      const scalePulse = 1 + Math.sin(time * 2 + i) * 0.1;
      dummy.scale.setScalar(s.scale * 0.15 * scalePulse);

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, ORNAMENT_COUNT]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        roughness={0.1}
        metalness={0.9}
        envMapIntensity={2.0}
      />
    </instancedMesh>
  );
}
