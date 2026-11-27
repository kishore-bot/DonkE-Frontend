import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { AnimationMixer, Box3, Group, LoopOnce, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import type { StageMotion } from './Stage';
import { themes } from '../../shared/themes';

import { SceneBoundary } from '../../shared/scene/SceneBoundary';

const profiles = {
  strike: { clips: /strike|action|attack/i, yaw: -.58, tilt: -.12, lift: .13 },
  resolve: { clips: /resolve|victory|celebrat/i, yaw: .35, tilt: -.08, lift: .27 },
  victory: { clips: /^victory$/i, yaw: .7, tilt: .14, lift: .46 },
  transform: { clips: /^transform$/i, yaw: 2.3, tilt: -.18, lift: .55 },
  salute: { clips: /salute|bow/i, yaw: -.16, tilt: .22, lift: .10 },
  flourish: { clips: /flourish|fan[_ -]?emote/i, yaw: 1.12, tilt: -.17, lift: .23 },
};

function Hero({ url, signature, motion }: { url: string; signature: number; motion?: StageMotion }) {
  const profile = profiles[motion ?? 'strike'];
  const asset = useLoader(GLTFLoader, url);
  const scene = useMemo(() => clone(asset.scene), [asset]);
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  const stage = useRef<Group>(null);
  const elapsed = useRef(0);
  const burst = useRef(0);
  const { center, scale, card, sword } = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    const size = bounds.getSize(new Vector3());
    const crimson = url === themes.crimson.model && asset.animations.length === 0;
    return {
      center: bounds.getCenter(new Vector3()).negate(),
      scale: 2.55 / Math.max(size.x, size.y, size.z, 0.01),
      card: crimson ? scene.getObjectByName('node_4') : undefined,
      sword: crimson ? scene.getObjectByName('node_5') : undefined,
    };
  }, [asset, scene, url]);
  useEffect(() => {
    const idle = asset.animations.find(({ name }) => /idle/i.test(name)) ?? asset.animations[0];
    const clip = signature ? asset.animations.find(({ name }) => profile.clips.test(name)) : undefined;
    burst.current = signature && !clip ? 1 : 0;
    const reset = () => { if (idle) mixer.clipAction(idle).reset().play(); };
    if (clip) {
      const action = mixer.clipAction(clip).reset().setLoop(LoopOnce, 1);
      action.clampWhenFinished = motion === 'transform';
      action.play();
      if (motion !== 'transform') mixer.addEventListener('finished', reset);
    } else reset();
    return () => {
      mixer.removeEventListener('finished', reset);
      mixer.stopAllAction();
    };
  }, [signature, asset, mixer, profile, motion]);
  useFrame((_, delta) => {
    mixer.update(delta);
    if (!stage.current) return;
    elapsed.current += delta;
    burst.current = Math.max(0, burst.current - delta * 1.35);
    const time = elapsed.current;
    const pose = Math.sin(Math.PI * burst.current);
    const idle = asset.animations.length === 0 ? 1 : 0;
    const strike = motion ? 0 : pose;
    stage.current.rotation.y = -0.13 + idle * Math.sin(time * 0.8) * 0.16 + pose * profile.yaw;
    stage.current.rotation.z = pose * profile.tilt;
    stage.current.position.y = 0.25 + idle * Math.sin(time * 1.9) * 0.05 + pose * profile.lift;
    if (card) {
      card.position.y = Math.sin(time * 2.8) * 0.08 + strike * 0.24;
      card.position.z = strike * 0.2;
    }
    if (sword) {
      sword.rotation.z = strike * -0.62;
      sword.position.x = -strike * 0.47;
      sword.position.z = strike * 0.25;
    }
  });
  return <group ref={stage} position={[0, 0.25, 0]}>
    <group scale={scale}><group position={center}><primitive object={scene} /></group></group>
  </group>;
}

function Relic({ color, action, signature }: { color: string; action: boolean; signature: number }) {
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

export default function StageScene({ accent, model, hero, action, signature, motion, fallback, fallbackModel }: {
  accent: string; model: string; hero: boolean; action: boolean; signature: number; motion?: StageMotion; fallback: ReactNode; fallbackModel?: string;
}) {
  const relic = <Relic color={accent} action={action} signature={signature} />;
  const backup = fallbackModel && model !== fallbackModel
    ? <SceneBoundary fallback={relic}><Suspense fallback={relic}>
      <Hero url={fallbackModel} signature={signature} motion={motion} />
    </Suspense></SceneBoundary>
    : relic;
  return <Canvas dpr={[1, 1.4]} camera={{ position: [0, 0.55, 4.6], fov: 42 }} fallback={fallback}>
    <ambientLight intensity={1.6} />
    <directionalLight color={accent} position={[3, 4, 4]} intensity={3} />
    {hero ? <SceneBoundary key={model} fallback={backup}>
      <Suspense fallback={relic}><Hero url={model} signature={signature} motion={motion} /></Suspense>
    </SceneBoundary> : relic}
  </Canvas>;
}
