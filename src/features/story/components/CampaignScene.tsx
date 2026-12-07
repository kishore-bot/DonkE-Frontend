import { Canvas, createPortal, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { AnimationMixer, LoopOnce } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { BladeFire } from '../../../shared/scene/BladeFire';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import { asset } from '../../../shared/helpers/asset';

import type { CampaignStage } from '../types';
import { CampaignArena } from './CampaignArena';

type Clip = 'attack' | 'cast' | 'hit' | 'talk' | 'victory' | 'defeat';
export type ChapterCue = { actor: 'asta' | 'rival'; sequence: number; clip?: Clip; rivalIndex?: number };

const model = (name: string) => asset('/models/chapter-1/' + name + '.glb');

function Actor({ name, position, yaw, clip, sequence }: {
  name: 'asta' | 'revchi'; position: [number, number, number]; yaw: number;
  clip: Clip | undefined; sequence: number | undefined;
}) {
  const rig = useLoader(GLTFLoader, model(name));
  const scene = useMemo(() => clone(rig.scene), [rig]);
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);

  useEffect(() => {
    const idle = rig.animations.find(animation => animation.name === 'idle');
    const oneShot = clip && rig.animations.find(animation => animation.name === clip);
    const playIdle = () => { if (idle) mixer.clipAction(idle).reset().play(); };
    if (oneShot) {
      mixer.clipAction(oneShot).reset().setLoop(LoopOnce, 1).play();
      mixer.addEventListener('finished', playIdle);
    } else playIdle();

    return () => {
      mixer.removeEventListener('finished', playIdle);
      mixer.stopAllAction();
    };
  }, [clip, mixer, rig, sequence]);

  useFrame((_, delta) => mixer.update(delta));
  const swordHand = name === 'asta' && scene.getObjectByName('handR');
  return <group position={position} rotation-y={yaw}>
    <primitive object={scene} />
    {swordHand && createPortal(<SceneBoundary fallback={null}><Suspense fallback={null}>
      <group position={[0, -.22, 0]} rotation-z={Math.PI} scale={[1.1, .8, 1]}>
        <BladeFire />
      </group>
    </Suspense></SceneBoundary>, swordHand)}
  </group>;
}

function HageTower() {
  const tower = useLoader(GLTFLoader, model('hage-tower-exterior'));
  return <primitive object={tower.scene} />;
}

export default function CampaignScene({ stage, cue, fallback }: {
  stage: CampaignStage; cue?: ChapterCue; fallback: ReactNode;
}) {
  const hage = stage === 'hage';
  const sky = stage === 'exam' ? '#665f7b' : stage === 'saussy' ? '#39536d' : '#1d213b';
  const astaClip = cue?.actor === 'asta' ? cue.clip ?? 'attack' : cue?.actor === 'rival' ? 'hit' : undefined;

  return <Canvas dpr={[1, 1.4]} camera={{ position: [0, 2.8, 9.2], rotation: [-0.27, 0, 0], fov: 44 }} fallback={fallback}>
    <color attach="background" args={[sky]} />
    <fog attach="fog" args={[sky, 11, 24]} />
    <hemisphereLight args={['#bacaf2', '#4b3852', 2.1]} />
    <directionalLight color="#ffdbab" position={[3, 6, 5]} intensity={2.7} />
    {hage ? <HageTower /> : <CampaignArena stage={stage} cue={cue} />}
    <Actor name="asta" position={[hage ? -1.1 : -0.95, 0.13, 4.8]} yaw={0.54} sequence={cue?.sequence} clip={astaClip} />
    {hage && <Actor name="revchi" position={[1.1, 0.13, 4.8]} yaw={-0.54} sequence={cue?.sequence}
      clip={cue?.actor === 'rival' ? 'cast' : cue?.actor === 'asta' && !cue.clip ? 'hit' : undefined} />}
  </Canvas>;
}
