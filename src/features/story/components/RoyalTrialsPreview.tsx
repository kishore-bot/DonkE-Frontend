import { lazy, Suspense, useState, type CSSProperties } from 'react';
import { asset } from '../../../shared/helpers/asset';
import { packAsset } from '../../season/helpers/packAsset';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import type { StageMotion } from '../../home/types';
import { ROYAL_TRIALS_PACK } from '../content/royalTrials';
import { CharacterWardrobe } from '../../progress/components/CharacterWardrobe';
import { shopCharacters } from '../../progress/helpers/store';
import { TrialsScorecard } from './TrialsScorecard';

const Stage = lazy(() => import('../../home/components/Stage'));
const SeasonSet = lazy(() => import('./SeasonSet'));
const cast = [
  ['asta', 'Asta', 'crimson'], ['yuno', 'Yuno', 'tempest'], ['noelle', 'Noelle', 'tempest'],
  ['langris', 'Langris', 'crimson'], ['finral', 'Finral', 'tempest'], ['mimosa', 'Mimosa', 'tempest'],
] as const satisfies readonly (readonly [string, string, ThemeId])[];
const scenes = [
  ['yuno_night', 'Yuno · Night in Hage'], ['yuno_candidate', 'Yuno · Golden Candidate'],
  ['yuno_place', 'Yuno · Earn Your Place'], ['yuno_dungeon', 'Yuno · Upper Dungeon'],
  ['asta_exam', 'Asta · Entrance Exam'], ['asta_saussy', 'Asta · Trouble in Saussy'],
  ['asta_dungeon', 'Asta · Flooded Dungeon'],
] as const;
const rivals = ['Revchi', 'Heath', 'Mars', 'Lotus', 'Salim'];
const skins = [
  ['asta_cinder_cut_skin', 'Cinder Cut'], ['yuno_windfold_skin', 'Windfold'],
  ['noelle_tideglass_skin', 'Tideglass'], ['yami_after_hours_skin', 'After Hours'],
  ['black_bulls_workshop_skin', 'Bulls’ Workshop'], ['golden_dawn_daybreak_skin', 'Dawn Ledger'],
] as const;
const motions = [['strike', 'Strike'], ['victory', 'Victory'], ['transform', 'Transform']] as const;
const localMedia = import.meta.glob('/season-assets/royal-trials-v1/*.{glb,webm,webp}');
function media(id: string) {
  const extension = id.endsWith('_rig') || id.endsWith('_stage') ? '.glb' : id.endsWith('_fight') ? '.webm' : '.webp';
  const path = '/season-assets/' + ROYAL_TRIALS_PACK + '/' + id + extension;
  return path in localMedia ? asset(path) : packAsset(ROYAL_TRIALS_PACK, id);
}

export default function RoyalTrialsPreview() {
  const [rig, setRig] = useState<(typeof cast)[number]>(cast[0]);
  const [animation, setAnimation] = useState<{ motion?: StageMotion; take: number }>({ take: 0 });
  const [scene, setScene] = useState<(typeof scenes)[number]>(scenes[0]);
  const [view, setView] = useState<'still' | 'set' | 'clip'>('still');
  const [skin, setSkin] = useState<(typeof skins)[number]>(skins[0]);
  const [wardrobe, setWardrobe] = useState<(typeof shopCharacters)[number]>(shopCharacters[0]);
  const yuno = scene[0].startsWith('yuno_');
  const still = media(scene[0] + '_still');

  return <section className="season-panel trials-preview" aria-labelledby="trials-preview-heading">
    <header className="trials-preview-cover" style={{ '--trials-cover': 'url(' + media('royal_trials_key_art') + ')' } as CSSProperties}>
      <div><p>Season 2 development preview</p>
        <h2 id="trials-preview-heading">Royal Knights Trials</h2>
        <p>Earn your seat at the royal table. When the final bell rings, watch the empty chair.</p>
      </div>
    </header>
    <TrialsScorecard />
    <details className="trials-wardrobe">
      <summary>Store outfits, emotes and music</summary>
      <label htmlFor="trial-wardrobe">Character collection</label>
      <select id="trial-wardrobe" value={wardrobe.id}
        onChange={event => setWardrobe(shopCharacters.find(item => item.id === event.target.value) ?? shopCharacters[0])}>
        {shopCharacters.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <CharacterWardrobe key={wardrobe.id} hero={wardrobe}
        previewRig={wardrobe.id === 'yami' ? undefined : media('royal_' + wardrobe.id + '_rig')} />
    </details>
    <div className="trials-preview-columns">
      <section aria-labelledby="trial-rigs-heading">
        <h3 id="trial-rigs-heading">Character rigs</h3>
        <label htmlFor="trial-rig">Character</label>
        <select id="trial-rig" value={rig[0]} onChange={event => {
          setRig(cast.find(character => character[0] === event.target.value) ?? cast[0]);
          setAnimation({ take: 0 });
        }}>{cast.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
        <Suspense fallback={<p role="status">Loading character…</p>}>
          <Stage key={rig[0]} hero theme={rig[2]} modelUrl={media('royal_' + rig[0] + '_rig')}
            signature={animation.take} motion={animation.motion} fallbackMark={rig[1]} />
        </Suspense>
        <div className="season-actions">{motions.map(([motion, label]) => <button key={motion} type="button"
          onClick={() => setAnimation(current => ({ motion, take: current.take + 1 }))}>{label}</button>)}</div>
      </section>
      <section aria-labelledby="trial-scenes-heading">
        <h3 id="trial-scenes-heading">Campaign media</h3>
        <label htmlFor="trial-scene">Chapter</label>
        <select id="trial-scene" value={scene[0]} onChange={event => {
          setScene(scenes.find(item => item[0] === event.target.value) ?? scenes[0]);
          setView('still');
        }}>{scenes.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
        <div className="season-actions">
          <button type="button" aria-pressed={view === 'set'} onClick={() => setView('set')}>View 3D stage</button>
          {yuno && <button type="button" aria-pressed={view === 'clip'} onClick={() => setView('clip')}>Watch motion comic</button>}
        </div>
        {view === 'set' ? <Suspense fallback={<p role="status">Loading stage…</p>}>
          <SeasonSet key={scene[0]} url={media(scene[0] + '_stage')} />
        </Suspense> : view === 'clip' ? <video key={scene[0]} className="trials-preview-media" aria-label={scene[1] + ' motion comic'}
          src={media(scene[0] + '_fight')} poster={still} preload="metadata" controls playsInline muted />
          : yuno ? <img className="trials-preview-media" src={still} alt={scene[1] + ' story illustration'} loading="lazy" />
            : <p>{scene[1]}</p>}
      </section>
      <section aria-labelledby="trial-rivals-heading">
        <h3 id="trial-rivals-heading">Rival portraits</h3>
        <ul className="trials-portraits">{rivals.map(name => <li key={name}>
          <img src={media(name.toLowerCase() + '_portrait')} alt="" width="512" height="512" loading="lazy" />{name}
        </li>)}</ul>
      </section>
      <section className="trials-cosmetics" aria-labelledby="trial-cosmetics-heading">
        <h3 id="trial-cosmetics-heading">Card skin artwork</h3>
        <label htmlFor="trial-skin">Skin</label>
        <select id="trial-skin" value={skin[0]} onChange={event => setSkin(skins.find(item => item[0] === event.target.value) ?? skins[0])}>
          {skins.map(([sku, label]) => <option key={sku} value={sku}>{label}</option>)}
        </select>
        <img src={media(skin[0])} alt={skin[1] + ' card stock'} width="1024" height="1024" loading="lazy" />
      </section>
    </div>
  </section>;
}
