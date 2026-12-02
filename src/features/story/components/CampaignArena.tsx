import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Group, Mesh } from 'three';
import type { CampaignStage } from '../types';
import type { ChapterCue } from './CampaignScene';

type Arena = Exclude<CampaignStage, 'hage'>;
type RivalLook = { armor: string; accent: string; hair: string; gear: 'shield' | 'staff' | 'crystal' | 'orb' };

const rivals: Record<Arena, readonly RivalLook[]> = {
  exam: [{ armor: '#80623e', accent: '#d7a55c', hair: '#cab05c', gear: 'shield' }],
  saussy: [
    { armor: '#243651', accent: '#81def7', hair: '#6b7084', gear: 'staff' },
    { armor: '#435367', accent: '#c7edfa', hair: '#3c394b', gear: 'orb' },
  ],
  dungeon: [
    { armor: '#502e52', accent: '#ff92dd', hair: '#ebd9e7', gear: 'crystal' },
    { armor: '#444158', accent: '#bda7e2', hair: '#3c302f', gear: 'orb' },
  ],
};

function Stone({ position, size, color }: {
  position: [number, number, number]; size: [number, number, number]; color: string;
}) {
  return <mesh position={position}><boxGeometry args={size} /><meshStandardMaterial color={color} /></mesh>;
}

function Shard({ position, height, color }: { position: [number, number, number]; height: number; color: string }) {
  return <mesh position={position} rotation-z={0.17} scale-y={height}>
    <octahedronGeometry args={[0.45]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} flatShading />
  </mesh>;
}

function Rival({ look, index, cue }: { look: RivalLook; index: number; cue?: ChapterCue }) {
  const body = useRef<Group>(null);
  const effect = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const casting = cue?.actor === 'rival' && (cue.rivalIndex ?? 0) === index;
  const reacting = cue?.actor === 'asta' && !cue.clip;
  useEffect(() => { elapsed.current = 0; }, [cue?.sequence]);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const progress = Math.min(elapsed.current / 0.9, 1);
    const motion = Math.sin(progress * Math.PI);
    if (body.current) {
      body.current.rotation.z = motion * (reacting ? -0.42 : casting ? 0.25 : 0);
      body.current.position.x = motion * (reacting ? 0.3 : casting ? -0.24 : 0);
    }
    if (effect.current) {
      effect.current.visible = casting && progress < 1;
      effect.current.scale.setScalar(0.3 + progress * 1.8);
      effect.current.rotation.z = progress * 1.8;
    }
  });

  return <group position={[index === 0 ? 0.85 : 1.7, 0.13, index === 0 ? 4.65 : 3.95]} rotation-y={-0.53}
    scale={index === 0 ? 1 : 0.83}>
    <group ref={body}>
      <Stone position={[0, 0.86, 0]} size={[0.48, 0.59, 0.32]} color={look.armor} />
      <Stone position={[0, 0.68, 0.17]} size={[0.48, 0.11, 0.06]} color={look.accent} />
      <mesh position={[0, 1.34, 0]}><icosahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color="#ce977c" flatShading /></mesh>
      <mesh position={[0, 1.49, -0.015]} scale={[1, 0.7, 1]}><icosahedronGeometry args={[0.26, 0]} /><meshStandardMaterial color={look.hair} flatShading /></mesh>
      {[-1, 1].map(side => <group key={side}>
        <Stone position={[side * 0.12, 0.29, 0]} size={[0.18, 0.49, 0.19]} color={look.armor} />
        <Stone position={[side * 0.12, 0.075, 0.05]} size={[0.2, 0.15, 0.3]} color="#262338" />
        <Stone position={[side * 0.29, 0.89, 0]} size={[0.18, 0.45, 0.19]} color={look.armor} />
      </group>)}
      {look.gear === 'shield' && <mesh position={[-0.3, 0.85, 0.26]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.34, 0.34, 0.1, 8]} /><meshStandardMaterial color={look.accent} metalness={0.5} roughness={0.38} />
      </mesh>}
      {look.gear === 'staff' && <Stone position={[-0.39, 0.77, 0.14]} size={[0.075, 1.48, 0.075]} color={look.accent} />}
      {look.gear === 'crystal' && <Shard position={[-0.38, 0.87, 0.16]} height={1.55} color={look.accent} />}
      {look.gear === 'orb' && <mesh position={[-0.4, 0.92, 0.29]}>
        <icosahedronGeometry args={[0.16, 1]} /><meshStandardMaterial color={look.accent} emissive={look.accent} emissiveIntensity={0.55} />
      </mesh>}
    </group>
    <mesh ref={effect} position={[-0.44, 0.99, 0.36]} visible={false}>
      <torusGeometry args={[0.46, 0.028, 8, 32]} /><meshBasicMaterial color={look.accent} transparent opacity={0.72} />
    </mesh>
  </group>;
}

export function CampaignArena({ stage, cue }: { stage: Arena; cue?: ChapterCue }) {
  const exam = stage === 'exam';
  const saussy = stage === 'saussy';
  const ground = exam ? '#817569' : saussy ? '#7c9ca7' : '#514568';

  return <>
    <Stone position={[0, -0.15, 2]} size={[19, 0.3, 14]} color={ground} />
    {Array.from({ length: 9 }, (_, index) => <Stone key={index} position={[(index - 4) * 1.03, 0.015, 4.6]}
      size={[0.96, 0.04, 2.4]} color={index % 2 ? ground : exam ? '#a29884' : saussy ? '#a0b5c1' : '#655579'} />)}
    {exam ? <>
      <Stone position={[0, 0.45, 0.2]} size={[13, 0.9, 0.8]} color="#b09879" />
      <Stone position={[0, 1.22, -0.26]} size={[13, 0.8, 0.75]} color="#968164" />
      {[-4.5, -2.3, 0, 2.3, 4.5].map(x => <group key={x}>
        <Stone position={[x, 1.86, -0.55]} size={[0.36, 3.72, 0.42]} color="#ddc5a1" />
        <Stone position={[x + 0.62, 2.65, -0.5]} size={[0.85, 1.17, 0.1]} color="#782c50" />
      </group>)}
    </> : saussy ? [-3.4, 2.8].map(x => <group key={x} position={[x, 0, 0.45]}>
      <Stone position={[0, 0.7, 0]} size={[2, 1.4, 1.3]} color="#506372" />
      <Stone position={[0, 0.8, 0.67]} size={[0.52, 0.83, 0.05]} color="#24394a" />
      <mesh position={[0, 1.71, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.54, 1.2, 4]} /><meshStandardMaterial color="#bed1d8" /></mesh>
      <Shard position={[x > 0 ? -1.3 : 1.26, 0.47, 1.4]} height={1.7} color="#83e3ff" />
    </group>) : <>
      <Stone position={[0, 1.2, -0.45]} size={[13, 2.4, 0.7]} color="#3e3753" />
      {[-4.1, -2.25, 2.25, 4.1].map((x, index) => <group key={x}>
        <Stone position={[x, 1.75, 0.2]} size={[0.7, 3.5, 0.7]} color="#645775" />
        <Shard position={[x * 0.82, 0.72, 1.45]} height={2.2 + index * 0.15} color={index % 2 ? '#d878db' : '#9478ef'} />
      </group>)}
      <Stone position={[0, 1.3, -0.06]} size={[1.2, 2.6, 0.14]} color="#282036" />
    </>}
    {rivals[stage].map((look, index) => <Rival key={look.gear} look={look} index={index} cue={cue} />)}
  </>;
}
