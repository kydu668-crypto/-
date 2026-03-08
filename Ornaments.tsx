import { OrbitControls, Environment } from '@react-three/drei';
import { TreeParticles } from './TreeParticles';
import { Ornaments } from './Ornaments';
import { Star } from './Star';
import { Presents } from './Presents';
import { Ribbons } from './Ribbons';
import { PostProcessing } from './PostProcessing';
import { TreeMorphState } from '../App';

interface SceneProps {
  morphState: TreeMorphState;
}

export function Scene({ morphState }: SceneProps) {
  return (
    <>
      <color attach="background" args={['#020403']} />
      
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} color="#ffffff" />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} color="#d4af37" />
      <pointLight position={[0, 5, 0]} intensity={2} color="#00ff88" distance={10} />

      <group position={[0, -4, 0]}>
        <TreeParticles morphState={morphState} />
        <Ribbons morphState={morphState} />
        <Ornaments morphState={morphState} />
        <Star morphState={morphState} />
        <Presents morphState={morphState} />
      </group>

      <OrbitControls 
        enablePan={false}
        enableZoom={true}
        minDistance={5}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2 + 0.1}
        autoRotate
        autoRotateSpeed={0.5}
      />

      <Environment background={false}>
        <color attach="background" args={['#020403']} />
      </Environment>
      <PostProcessing />
    </>
  );
}
