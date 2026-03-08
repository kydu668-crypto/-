import { Canvas } from '@react-three/fiber';
import { Suspense, useState } from 'react';
import { Scene } from './components/Scene';
import { Loader } from '@react-three/drei';
import { Sparkles } from 'lucide-react';

export type TreeMorphState = 'SCATTERED' | 'TREE_SHAPE';

export default function App() {
  const [morphState, setMorphState] = useState<TreeMorphState>('TREE_SHAPE');

  return (
    <div className="w-full h-screen bg-[#050a08] relative overflow-hidden font-sans text-white">
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 2, 12], fov: 45 }}>
          <Suspense fallback={null}>
            <Scene morphState={morphState} />
          </Suspense>
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8">
        <header className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-serif tracking-widest text-[#d4af37] uppercase mb-2">
              Love
            </h1>
            <p className="text-sm text-gray-400 tracking-wider uppercase">
              Interactive Christmas Tree
            </p>
          </div>
          <div className="flex items-center gap-2 text-[#d4af37]">
            <Sparkles size={20} />
            <span className="text-sm font-medium tracking-widest uppercase">
              2026 Collection
            </span>
          </div>
        </header>

        <footer className="flex justify-end pb-8">
          <button
            onClick={() => setMorphState(s => s === 'SCATTERED' ? 'TREE_SHAPE' : 'SCATTERED')}
            className="pointer-events-auto px-8 py-3 rounded-full border border-[#d4af37]/30 bg-[#0a1410]/80 backdrop-blur-md text-[#d4af37] font-medium tracking-widest uppercase text-sm hover:bg-[#d4af37]/10 transition-colors duration-300 flex items-center gap-3"
          >
            {morphState === 'SCATTERED' ? 'Assemble Tree' : 'Scatter Elements'}
          </button>
        </footer>
      </div>
      <Loader />
    </div>
  );
}
