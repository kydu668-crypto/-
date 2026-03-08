import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState } from '../App';

interface StarProps {
  morphState: TreeMorphState;
}

export function Star({ morphState }: StarProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { scatterPos, treePos } = useMemo(() => {
    return {
      scatterPos: new THREE.Vector3((Math.random() - 0.5) * 15, Math.random() * 15, (Math.random() - 0.5) * 15),
      treePos: new THREE.Vector3(0, 8.5, 0)
    };
  }, []);

  const progress = useRef(morphState === 'TREE_SHAPE' ? 1 : 0);

  const starGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const outerRadius = 0.4;
    const innerRadius = 0.15;
    const points = 5;
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) shape.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      else shape.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    shape.closePath();
    const extrudeSettings = { depth: 0.2, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.05, bevelThickness: 0.05 };
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();
    return geom;
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const target = morphState === 'TREE_SHAPE' ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, target, 3, delta);

    const p = progress.current;
    const easeP = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

    meshRef.current.position.lerpVectors(scatterPos, treePos, easeP);

    if (p < 0.99) {
      meshRef.current.rotation.y += delta;
      meshRef.current.rotation.x += delta * 0.5;
    } else {
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, 0, 0.1);
      meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, 0, 0.1);
    }
  });

  return (
    <mesh ref={meshRef} geometry={starGeometry}>
      <meshStandardMaterial color="#ffffff" emissive="#ffea00" emissiveIntensity={5} roughness={0.1} metalness={1} />
    </mesh>
  );
}
