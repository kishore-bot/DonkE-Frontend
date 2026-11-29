import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, type ReactNode } from 'react';
import { AnimationMixer, LoopOnce } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { asset } from '../../../shared/helpers/asset';

export type ChapterCue = { actor: 'asta' | 'revchi'; sequence: number };

const model = (name: string) => asset('/models/chapter-1/' + name + '.glb');

function Actor({ name, position, yaw, clip, sequence }: {
  name: ChapterCue['actor']; position: [number, number, number]; yaw: number;
  clip: 'attack' | 'cast' | 'hit' | undefined; sequence: number | undefined;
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
  return <group position={position} rotation-y={yaw}><primitive object={scene} /></group>;
}

function HageTower() {
  const tower = useLoader(GLTFLoader, model('hage-tower-exterior'));
  return <primitive object={tower.scene} />;
}

export default function ChapterOneScene({ cue, fallback }: { cue?: ChapterCue; fallback: ReactNode }) {
  return <Canvas dpr={[1, 1.4]} camera={{ position: [0, 2.8, 9.2], rotation: [-0.27, 0, 0], fov: 44 }} fallback={fallback}>
    <color attach="background" args={['#1d213b']} />
    <fog attach="fog" args={['#1d213b', 11, 24]} />
    <hemisphereLight args={['#bacaf2', '#4b3852', 2.1]} />
    <directionalLight color="#ffdbab" position={[3, 6, 5]} intensity={2.7} />
    <HageTower />
    <Actor name="asta" position={[-1.1, 0.13, 4.8]} yaw={0.54} sequence={cue?.sequence}
      clip={cue?.actor === 'asta' ? 'attack' : cue?.actor === 'revchi' ? 'hit' : undefined} />
    <Actor name="revchi" position={[1.1, 0.13, 4.8]} yaw={-0.54} sequence={cue?.sequence}
      clip={cue?.actor === 'revchi' ? 'cast' : cue?.actor === 'asta' ? 'hit' : undefined} />
  </Canvas>;
}
