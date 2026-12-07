import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { AnimationMixer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { asset } from '../helpers/asset';

/** Local +Y points from the hilt to the tip. Each mount owns its animation weights. */
export function BladeFire() {
  const gltf = useLoader(GLTFLoader, asset('/models/blade-fire.glb'));
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  useEffect(() => {
    mixer.clipAction(gltf.animations[0]!).play();
    return () => { mixer.stopAllAction(); mixer.uncacheRoot(scene); };
  }, [gltf, mixer, scene]);
  useFrame((_, dt) => mixer.update(Math.min(dt, .08)));
  return <primitive object={scene} dispose={null} />;
}
