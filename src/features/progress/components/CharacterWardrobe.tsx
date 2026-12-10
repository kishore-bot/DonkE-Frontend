import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { collections } from '../../../domain/characterCollections';
import { accentCharacterEmote, auditionCharacterTheme } from '../../../shared/audio/characterThemes';
import { asset } from '../../../shared/helpers/asset';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { packAsset } from '../../season/helpers/packAsset';
import { ROYAL_TRIALS_PACK } from '../../story/content/royalTrials';
import { MatchCharacterAvatar } from '../../table/components/MatchCharacterAvatar';
import { TableReaction } from '../../table/components/TableReaction';
import type { shopCharacters } from '../helpers/store';
import './wardrobe.css';

const Stage = lazy(() => import('../../home/components/Stage'));

export function CharacterWardrobe({ hero, previewRig }: { hero: (typeof shopCharacters)[number]; previewRig?: string }) {
  const collection = collections[hero.id];
  const [modelOpen, setModelOpen] = useState(false);
  const [performance, setPerformance] = useState({ index: 0, take: 0 });
  const [playing, setPlaying] = useState(false);
  const stopAudio = useRef<() => void>(undefined);
  useEffect(() => () => stopAudio.current?.(), []);
  const emote = collection.emotes[performance.index]!;
  const fallback = asset('/models/' + hero.theme + '-rig-v1.glb');
  const modelUrl = previewRig ?? (hero.id === 'yami' ? fallback : packAsset(ROYAL_TRIALS_PACK, 'royal_' + hero.id + '_rig'));

  function toggleTrack() {
    if (playing) {
      stopAudio.current?.();
      setPlaying(false);
    } else {
      setPlaying(true);
      stopAudio.current = auditionCharacterTheme(hero.id, () => setPlaying(false));
    }
  }

  return <section className="character-wardrobe" data-outfit={collection.outfit} aria-label={hero.name + ' collection preview'}>
    <header className="wardrobe-look" style={{ '--wardrobe-art': 'url(' + asset('/art/' + hero.theme + '.webp') + ')' } as CSSProperties}>
      <MatchCharacterAvatar id={hero.id} />
      <div><h3>{hero.name}</h3><p>{collection.outfitName}</p><small>{hero.power}</small></div>
    </header>
    <ExpressivePressable className="clover-button clover-quiet" feedback="tap" pressed={modelOpen}
      onPress={() => setModelOpen(open => !open)}>{modelOpen ? 'Close 3D outfit' : 'View 3D outfit'}</ExpressivePressable>
    {modelOpen && <Suspense fallback={<p role="status">Loading outfit…</p>}>
      <Stage hero theme={hero.theme} modelUrl={modelUrl} fallbackModel={fallback} costume={collection.outfit}
        fallbackMark={hero.name} motion={emote.accent === 'strike' ? 'strike' : emote.motion} signature={performance.take} />
    </Suspense>}
    <div className="wardrobe-track">
      <div><strong>{collection.track}</strong><small>{collection.instrument}</small></div>
      <ExpressivePressable className="clover-button clover-quiet" sound="off" pressed={playing}
        onPress={toggleTrack}>{playing ? 'Stop soundtrack' : 'Play soundtrack'}</ExpressivePressable>
    </div>
    <div className="wardrobe-emotes" role="group" aria-label={hero.name + ' emotes'}>
      {collection.emotes.map((item, index) => <ExpressivePressable key={item.sku}
        className="clover-button clover-quiet" sound="off" pressed={performance.take > 0 && index === performance.index}
        onPress={() => {
          setPerformance(current => ({ index, take: current.take + 1 }));
          accentCharacterEmote(hero.id, item.accent === 'strike' ? 'strike' : item.motion);
        }}>{item.label}</ExpressivePressable>)}
    </div>
    {performance.take > 0 && <TableReaction key={performance.take} sku={emote.sku} character={hero.id}
      performer={hero.name} player="Preview" />}
  </section>;
}
