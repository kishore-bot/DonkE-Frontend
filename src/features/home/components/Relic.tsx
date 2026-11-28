import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Group } from 'three';

/** The procedural stand-in shown while a model loads or when it cannot. */
export function Relic({ color, action, signature }: { color: string; action: boolean; signature: number }) {
  const group = useRef<Group>(null);
  const motion = useRef(0);
  useEffect(() => { motion.current = action ? 1 : 0; }, [action, signature]);
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    motion.current = Math.max(0, motion.current - delta * 1.5);
    group.current.rotation.y += delta * (0.55 + motion.current * 4);
    group.current.position.y = Math.sin(clock.elapsedTime * 1.7) * 0.15 + motion.current * 0.4;
  });
  return <group ref={group} rotation={[0.2, 0, -0.22]}>
    <mesh><icosahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color={color} metalness={0.45} roughness={0.35} flatShading /></mesh>
    <mesh rotation={[1.2, 0.4, 0]}><torusGeometry args={[1.25, 0.034, 8, 48]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} /></mesh>
  </group>;
}
