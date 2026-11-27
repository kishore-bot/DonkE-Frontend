import { useEffect, useState } from 'react';
import { loadCollection, type SceneIdentity, type StoryEntry } from './api';
import { SceneCue } from './SceneCue';
import { StoryScene } from './StoryScene';

export function Transformation({ scene }: { scene: SceneIdentity }) {
  const [play, setPlay] = useState(0);
  return <div className="story-progress">
    <button type="button" onClick={() => setPlay(value => value + 1)}>{play ? 'Replay transformation' : 'Play transformation'}</button>
    {play > 0 && <>
      <button type="button" onClick={() => setPlay(0)}>Close scene</button>
      <div className="season-preview">
        <StoryScene scene={scene} signature={play} motion="transform" />
        <SceneCue attempt={scene} scene="transform" />
      </div>
    </>}
  </div>;
}

export function SeasonCollection({ token, onStory }: { token: string; onStory: (entry: StoryEntry) => void }) {
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof loadCollection>>>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let live = true;
    void loadCollection(token).then(value => { if (live) setEntries(value); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [token, retry]);

  return <section className="season-panel" aria-label="Past seasons">
    <h2>Past seasons</h2>
    {failed ? <button type="button" onClick={() => { setFailed(false); setRetry(value => value + 1); }}>Retry collection</button>
      : !entries ? <p role="status">Loading collection…</p>
      : !entries.length ? <p>Completed seasons and earned forms appear here.</p>
      : entries.map(entry => <div key={entry.season_id} className="story-progress">
        <h3>{entry.title}</h3>
        <p>{entry.character.name}{entry.awakened ? ' · Final form owned' : ''}</p>
        {entry.awakened && <Transformation scene={entry} />}
        {entry.chapters.map(chapter => <button key={chapter.id} type="button"
          onClick={() => onStory({ archive: { seasonId: entry.season_id, chapterId: chapter.id, token } })}>
          Replay {chapter.title}
        </button>)}
      </div>)}
  </section>;
}
