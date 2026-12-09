import { Canvas, useThree } from '@react-three/fiber';
import { Suspense, useEffect } from 'react';
import { BladeFire } from '../../../shared/scene/BladeFire';

/** Frames per second for the decorative sword: half the display rate is enough for a slow loop. */
const SWORD_FPS = 30;

/** Draws a frame on a fixed clock, so the canvas does not repaint (and re-blur the glass above it) every display frame. */
function Clock() {
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    const timer = window.setInterval(() => invalidate(), 1000 / SWORD_FPS);
    return () => window.clearInterval(timer);
  }, [invalidate]);
  return null;
}

export default function SwordBackdrop() {
  // On dense screens the edges are already fine; antialiasing would double the fill cost.
  const dense = window.devicePixelRatio >= 2;
  return <Canvas dpr={[1, 1.25]} frameloop="demand" camera={{ position: [0, .57, 2.55], fov: 30 }}
    gl={{ alpha: true, antialias: !dense, powerPreference: 'low-power' }} fallback={null}>
    <Clock />
    <Suspense fallback={null}><BladeFire /></Suspense>
  </Canvas>;
}
