import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { CanvasTexture, Mesh, SRGBColorSpace } from 'three';
import { cardKey, suits, type MatchEvent, type PlayedCard } from '../../domain/match';
import { themes, type ThemeId } from '../../shared/themes';
import { SceneBoundary } from '../../shared/scene/SceneBoundary';

const faceRanks = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King', 'Ace'];
const rankLabels = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

function TableCard({ played, offset, receiver }: { played: PlayedCard; offset: number; receiver?: number }) {
  const mesh = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 264;
    const ink = canvas.getContext('2d')!;
    const { card } = played;
    ink.fillStyle = '#fff2dd';
    ink.fillRect(0, 0, 192, 264);
    ink.fillStyle = card.suit === 'Hearts' || card.suit === 'Diamonds' ? '#a31d38' : '#201d2b';
    ink.font = 'bold 48px sans-serif';
    ink.fillText(rankLabels[faceRanks.indexOf(card.rank)] ?? card.rank, 16, 55);
    ink.font = '104px serif';
    ink.textAlign = 'center';
    ink.fillText(suits[card.suit], 96, 172);
    ink.font = '24px sans-serif';
    ink.fillText('Seat ' + (played.seat + 1), 96, 235);
    const image = new CanvasTexture(canvas);
    image.colorSpace = SRGBColorSpace;
    return image;
  }, [played]);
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
  return <mesh ref={mesh}><planeGeometry args={[.68, .93]} /><meshBasicMaterial map={texture} /></mesh>;
}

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
