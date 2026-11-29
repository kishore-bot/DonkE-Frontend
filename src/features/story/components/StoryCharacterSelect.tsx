import { useState } from 'react';
import { CloverIcon, type CloverMark } from '../../../shared/ui/CloverIcon';
import { CloverSegments } from '../../../shared/ui/CloverSegments';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { storyRoster, type StoryCharacter } from '../roster';
import { ChapterOnePreview } from './ChapterOnePreview';
import './story-character-select.css';

type Squad = keyof typeof storyRoster;
type StorySelection = { squad: Squad; character: StoryCharacter };
const squads = ['Black Bulls', 'Golden Dawn', 'Other leads'] as const;
const marks: Record<Squad, CloverMark> = { 'Black Bulls': 'crest', 'Golden Dawn': 'clover', 'Other leads': 'crown' };
const initialSelection: StorySelection = { squad: 'Black Bulls', character: storyRoster['Black Bulls'][0] };

function readSelection(key: string): StorySelection {
  try {
    const id = localStorage.getItem(key);
    for (const squad of squads) {
      const character = storyRoster[squad].find(entry => entry.id === id);
      if (character) return { squad, character };
    }
  } catch { /* Story is still available when storage is blocked. */ }
  return initialSelection;
}

export function StoryCharacterSelect({ playerId }: { playerId?: string }) {
  const key = 'donke.story.character.' + (playerId ?? 'guest');
  const [selected, setSelected] = useState(() => readSelection(key));
  const [squad, setSquad] = useState<Squad>(selected.squad);

  function choose(character: StoryCharacter) {
    setSelected({ squad, character });
    try { localStorage.setItem(key, character.id); }
    catch { /* Keep the choice for this visit. */ }
  }

  return <>
    <section className="story-character-select clover-panel" aria-labelledby="story-character-title">
      <h2 id="story-character-title">Choose a character</h2>
      <CloverSegments label="Story squads" choices={squads} active={squad} onSelect={setSquad} />
      <div key={squad} className="story-character-grid" role="group" aria-label={squad + ' characters'}>
        {storyRoster[squad].map(character => <ExpressivePressable
          key={character.id} className="clover-button story-character-card" feedback="tap"
          label={character.name} pressed={selected.character.id === character.id} onPress={() => choose(character)}>
          <strong>{character.name}</strong>
          {character.role && <small>{character.role}</small>}
        </ExpressivePressable>)}
      </div>
      <div className="story-character-current" aria-live="polite">
        <CloverIcon name={marks[selected.squad]} />
        <span><strong>{selected.character.name}</strong><small>{selected.squad} · Selected</small></span>
      </div>
    </section>
    {selected.character.id === 'asta'
      ? <ChapterOnePreview />
      : <p className="clover-panel story-character-status">{selected.character.name}’s first chapter is in development.</p>}
  </>;
}
