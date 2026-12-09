import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState } from 'react';
import { BladeFire } from '../../../shared/scene/BladeFire';

/** The steady rate the sword falls back to when a phone cannot keep up with its display. */
const FALLBACK_FPS = 30;
/** Consecutive slow frames (net of fast ones) before stepping down: about half a second at 60 Hz. */
const SLOW_LIMIT = 30;

/**
 * Draws on every display refresh (60, 90, 120 Hz or more). It remembers the
 * shortest frame gap it has seen as the display's own rate; when frames keep
 * arriving much later than that, the phone is struggling, so it switches to a
 * fixed 30 fps clock for the rest of the visit.
 */
function Governor() {
  const setFrameloop = useThree(state => state.setFrameloop);
  const invalidate = useThree(state => state.invalidate);
  const [throttled, setThrottled] = useState(false);
  const best = useRef(Infinity);
  const slow = useRef(0);

  useFrame((_, delta) => {
    if (throttled) return;
    // A long pause (tab hidden, app switched) says nothing about rendering speed.
    if (delta > .25) return;
    best.current = Math.min(best.current, delta);
    slow.current = delta > best.current * 1.8 ? slow.current + 1 : Math.max(0, slow.current - 1);
    if (slow.current > SLOW_LIMIT) setThrottled(true);
  });

  useEffect(() => {
    if (!throttled) return;
    setFrameloop('demand');
    const timer = window.setInterval(() => invalidate(), 1000 / FALLBACK_FPS);
    return () => window.clearInterval(timer);
  }, [throttled, setFrameloop, invalidate]);

  return null;
}

export default function SwordBackdrop() {
  // On dense screens the edges are already fine; antialiasing would double the fill cost.
  const dense = window.devicePixelRatio >= 2;
  return <Canvas dpr={[1, 1.25]} frameloop="always" camera={{ position: [0, .57, 2.55], fov: 30 }}
    gl={{ alpha: true, antialias: !dense, powerPreference: 'default' }} fallback={null}>
    <Governor />
    <Suspense fallback={null}><BladeFire /></Suspense>
  </Canvas>;
}
