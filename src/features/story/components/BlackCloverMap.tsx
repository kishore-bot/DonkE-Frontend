import { useEffect, useRef, useState, type ReactNode } from 'react';
import { storyRouteLabels } from '../../../domain/story';
import { asset } from '../../../shared/helpers/asset';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { FxClip } from '../../../shared/ui/FxClip';
import type { Manifest } from '../../season/types';
import { loadChapters } from '../api/chapters';
import { blackCloverChapters } from '../content/blackClover';
import { currentAct } from '../helpers/blackCloverMap';
import { chapterStatus, isPlayable, opensLabel } from '../helpers/chapterStatus';
import type { Chapter, StoryEntry } from '../types';
import { DialogueScene } from './DialogueScene';
import './campaign.css';
import './trials.css';

const ACT_ART: Record<number, string> = { 1: 'tower', 2: 'arena', 3: 'ruins' };

/** The season's one story: three acts, unlocked and cleared on the server. */
export function BlackCloverMap({ manifest, token, opening, aside, onStory }: {
  manifest: Manifest; token?: string;
  /** A chapter whose story should open at once, such as the next one after a clear. */
  opening?: string;
  /** Shown above the map, and put away while a chapter is being read. */
  aside?: ReactNode;
  onStory: (entry: StoryEntry) => void;
}) {
  const [chapters, setChapters] = useState<Chapter[]>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [chosen, setChosen] = useState(opening);
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const [adaptive, setAdaptive] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const seasonId = manifest.season_id;

  useEffect(() => {
    let live = true;
    void loadChapters(seasonId, token)
      .then(result => { if (live) { setChapters(result); setError(false); } })
      .catch(() => { if (live) setError(true); });
    return () => { live = false; };
  }, [seasonId, token, retry]);

  const row = chapters?.find(item => item.chapter_id === chosen);
  const script = row && blackCloverChapters.get(row.chapter_id);
  const reading = isPlayable(row) && script ? { row, script } : undefined;
  useEffect(() => { if (reading) scene.current?.focus(); }, [reading?.row.chapter_id]);

  // The map comes first (the main action), then the finals panel. The aside keeps its place while the map loads, so it is not mounted twice.
  const beside = (map: ReactNode) => <>{map}{aside}</>;
  if (error) return beside(<div role="alert">Could not load the story map. <button onClick={() => setRetry(value => value + 1)}>Retry</button></div>);
  if (!chapters) return beside(<p role="status">Loading the story map…</p>);

  if (reading) return <div tabIndex={-1} ref={scene}>
    {reading.row.route && <p className="campaign-goal">{storyRouteLabels[reading.row.route]}</p>}
    <DialogueScene key={reading.row.chapter_id} chapter={{ ...reading.script, title: reading.row.title }}
      lines={reading.script.before} doneLabel="Start duel" onBack={() => setChosen(undefined)}
      onDone={() => {
        const { cast } = manifest.pack;
        onStory({
          seasonId, chapterId: reading.row.chapter_id, token, adaptive, route: reading.row.route ?? undefined,
          // A saved character choice wins on the server; otherwise the duel is played as the chapter's hero.
          character: cast.find(item => item.id === reading.script.heroId) ?? cast[0]!,
        });
      }} />
  </div>;

  const current = row?.act ?? currentAct(chapters);
  return beside(<section className="trials-scorecard story-map" aria-labelledby="story-map-title">
    <header className="fx-host fx-hero">
      <FxClip name="grimoire-idle" mode="loop" />
      <h3 id="story-map-title">{manifest.pack.title}</h3>
    </header>
    <p>{chapters.filter(item => item.status === 'cleared').length} of {chapters.length} chapters cleared. Escape with the objective met to clear a chapter.</p>
    <label><input type="checkbox" checked={adaptive} onChange={event => setAdaptive(event.target.checked)} /> Adaptive rival</label>
    {[1, 2, 3].map(act => {
      const rows = chapters.filter(item => item.act === act);
      const open = toggled[act] ?? act === current;
      const scheduled = rows.find(item => item.status === 'scheduled');
      return <details key={act} data-act={act} open={open} onToggle={event => {
        const next = event.currentTarget.open;
        if (next !== open) setToggled(previous => ({ ...previous, [act]: next }));
      }}>
        <summary>
          {ACT_ART[act] && <img className="story-act-art" src={asset(`art/story-act-${ACT_ART[act]}-v1.webp`)}
            srcSet={`${asset(`art/story-act-${ACT_ART[act]}-v1-sm.webp`)} 640w, ${asset(`art/story-act-${ACT_ART[act]}-v1.webp`)} 1280w`}
            sizes="(max-width: 640px) 50vw, 640px" width={1280} height={720} alt="" loading="lazy" decoding="async" draggable={false} />}
          <span>Act {act}</span>
          <small>{rows.filter(item => item.status === 'cleared').length} of {rows.length} cleared{scheduled && ' · ' + opensLabel(scheduled.opens_at)}</small>
        </summary>
        <ol>{rows.map(chapter => {
          const content = blackCloverChapters.get(chapter.chapter_id);
          const rival = chapter.rival ?? content?.rivals[0];
          return <li key={chapter.chapter_id} data-status={chapter.status}>
            <span className="trials-seal" aria-hidden="true">{chapter.status === 'cleared' ? '✓' : chapters.indexOf(chapter) + 1}</span>
            <div>
              <h4>{chapter.title}</h4>
              <p className="trials-place">{content && content.place + ' · '}vs {rival}</p>
              {chapter.route && <p>{storyRouteLabels[chapter.route]}</p>}
              <p className="trials-status">{chapterStatus(chapter, chapters)}
                {chapter.status !== 'cleared' && <> · {chapter.coins} coins · {chapter.points} points</>}</p>
            </div>
            {isPlayable(chapter) && (content ? <ExpressivePressable className="clover-button clover-quiet" feedback="tap"
              onPress={() => setChosen(chapter.chapter_id)}>{(chapter.status === 'cleared' ? 'Replay ' : 'Open ') + chapter.title}</ExpressivePressable>
              : <small>Update the app to read this chapter</small>)}
          </li>;
        })}</ol>
      </details>;
    })}
  </section>);
}
