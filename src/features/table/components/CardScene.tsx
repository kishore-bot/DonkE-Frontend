import { Canvas } from '@react-three/fiber';
import type { ReactNode } from 'react';
import { cardKey } from '../../../domain/cards';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { SceneBoundary } from '../../../shared/scene/SceneBoundary';
import { themes, type ThemeId } from '../../../shared/theme/sceneThemes';
import { TableCard } from './TableCard';

export default function CardScene({ cards, moment, version, theme, fallback }: {
  cards: PlayedCard[]; moment?: MatchEvent; version: number; theme: ThemeId; fallback: ReactNode;
}) {
  return <SceneBoundary fallback={fallback}>
    <Canvas frameloop="demand" dpr={[1, 1.4]} camera={{ position: [0, 0, 4.8], fov: 40 }} fallback={fallback}>
      <mesh position={[0, 0, -.25]}><ringGeometry args={[.96, 1, 64]} /><meshBasicMaterial color={themes[theme].accent} transparent opacity={.34} /></mesh>
      {cards.map((played, index) => <TableCard key={version + ':' + cardKey(played.card)} played={played}
        offset={(index - (cards.length - 1) / 2) * .72} receiver={moment?.event === 'vettu' ? moment.receiver : undefined} />)}
    </Canvas>
  </SceneBoundary>;
}
