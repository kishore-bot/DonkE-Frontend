import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Mesh } from 'three';
import type { PlayedCard } from '../../../domain/match';
import { cardTexture } from '../helpers/cardTexture';

export function TableCard({ played, offset, receiver }: { played: PlayedCard; offset: number; receiver?: number }) {
  const mesh = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const texture = useMemo(() => cardTexture(played), [played]);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ invalidate }, delta) => {
    if (!mesh.current) return;
    // Demand mode may report a large delta after the table has been idle.
    elapsed.current += Math.min(delta, 0.05);
    const arrive = Math.min(1, elapsed.current / .3);
    const collect = receiver === undefined ? 0 : Math.min(1, Math.max(0, (elapsed.current - .72) / .45));
    const origin = played.seat % 2 ? 2.5 : -2.5;
    const destination = receiver === undefined ? offset : receiver % 2 ? 1.85 : -1.85;
    mesh.current.position.set(
      (origin * (1 - arrive) + offset * arrive) * (1 - collect) + destination * collect,
      .6 * (1 - arrive) + .68 * collect,
      .06 + (1 - arrive) * .4 + collect * .38,
    );
    mesh.current.rotation.set(-.17, (1 - arrive) * .65, offset * -.08);
    mesh.current.scale.setScalar(1 - .48 * collect);
    if (receiver === undefined ? arrive < 1 : collect < 1) invalidate();
  });
  return <mesh ref={mesh}><planeGeometry args={[.68, .93]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}
