import { dressForEvent } from '../helpers/eventCostume';
import type { EventCostume } from '../../../domain/eventEmotes';
import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AnimationMixer, Box3, Group, LoopOnce, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { profiles } from '../helpers/motionProfiles';
import type { StageMotion } from '../types';

export function HeroModel({ url, signature, motion, costume }: { url: string; signature: number; motion?: StageMotion; costume?: EventCostume }) {
  const profile = profiles[motion ?? 'strike'];
  const asset = useLoader(GLTFLoader, url);
  const scene = useMemo(() => clone(asset.scene), [asset]);
  useEffect(() => costume ? dressForEvent(scene, costume) : undefined, [scene, costume]);
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  const stage = useRef<Group>(null);
  const elapsed = useRef(0);
  const burst = useRef(0);
  const { center, scale, card, prop } = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    const size = bounds.getSize(new Vector3());
    // A model without clips gets procedural motion on its named parts.
    const still = asset.animations.length === 0;
    return {
      center: bounds.getCenter(new Vector3()).negate(),
      scale: 2.55 / Math.max(size.x, size.y, size.z, 0.01),
      card: still ? scene.getObjectByName('Card') : undefined,
      prop: still ? scene.getObjectByName('Prop') : undefined,
    };
  }, [asset, scene]);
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
    if (prop) {
      prop.rotation.z = strike * -0.62;
      prop.position.x = -strike * 0.47;
      prop.position.z = strike * 0.25;
    }
  });
  return <group ref={stage} position={[0, 0.25, 0]}>
    <group scale={scale}><group position={center}><primitive object={scene} /></group></group>
  </group>;
}
