import { useState } from 'react';
import type { SceneIdentity } from '../types';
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
