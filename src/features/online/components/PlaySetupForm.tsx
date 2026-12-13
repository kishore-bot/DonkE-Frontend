import { useState } from 'react';
import { CloverHeading } from '../../../shared/ui/CloverHeading';
import { CloverSegments } from '../../../shared/ui/CloverSegments';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { storyRoster } from '../../story/roster';
import type { PlaySetup } from '../api/playSetup';
import { MatchCharacterAvatar, matchCharacter } from '../../table/components/MatchCharacterAvatar';

const squads = ['Black Bulls', 'Golden Dawn', 'Other leads'] as const;
type Group = (typeof squads)[number] | 'Season cast' | 'Free heroes';

export function PlaySetupForm({ setup, saving, onSave, onCancel }: {
  setup: PlaySetup; saving: boolean; onSave: (characterId: string, name?: string) => void; onCancel?: () => void;
}) {
  const [username, setUsername] = useState('');
  const [chosen, setChosen] = useState(setup.character_id);
  const free = setup.season_cast.filter(item => item.free);
  const season = setup.season_cast.filter(item => !item.free);
  const groups: Group[] = [...(free.length ? ['Free heroes' as const] : []), ...(season.length ? ['Season cast' as const] : []), ...squads];
  const [group, setGroup] = useState<Group>(() => {
    if (free.some(item => item.id === chosen)) return 'Free heroes';
    if (season.some(item => item.id === chosen)) return 'Season cast';
    return squads.find(squad => storyRoster[squad].some(item => item.id === chosen)) ?? groups[0];
  });
  const options = group === 'Free heroes' ? free : group === 'Season cast' ? season : storyRoster[group];
  const current = matchCharacter(chosen) ?? setup.season_cast.find(item => item.id === chosen);
  const missingName = setup.display_name_required && Array.from(username.trim()).length < 2;

  return <>
    <CloverHeading character="noelle" title={setup.display_name_required ? 'Create your player' : 'Choose a character'}
      description={setup.season_title ?? 'DonKE Online'} icon="character" />
    <form className="clover-panel online-setup" onSubmit={event => {
      event.preventDefault();
      if (chosen && !missingName && !saving) onSave(chosen, setup.display_name_required ? username.trim() : undefined);
    }}>
      {setup.display_name_required && <label className="setup-username">Username
        <input autoComplete="nickname" name="username" required minLength={2} maxLength={40}
          value={username} onChange={event => setUsername(event.target.value)} placeholder="Your name at the table" disabled={saving} />
      </label>}
      <CloverSegments label="Character groups" choices={groups} active={group} onSelect={setGroup} />
      <div key={group} className="online-character-grid" role="group" aria-label={group + ' characters'}>
        {options.map(item => <ExpressivePressable key={item.id} className="clover-button online-character-card" feedback="tap"
          label={item.name} pressed={item.id === chosen} disabled={saving} onPress={() => setChosen(item.id)}>
          <MatchCharacterAvatar id={item.id} /><span><strong>{item.name}</strong><small>{'role' in item ? item.role : 'title' in item ? item.title : undefined}</small>
            {'free' in item && item.free && <em className="hero-free">Free</em>}</span>
        </ExpressivePressable>)}
      </div>
      <p className="setup-selection" aria-live="polite">{current ? 'Selected · ' + current.name : 'Choose a character to continue.'}</p>
      <button type="submit" className="clover-button clover-primary" disabled={saving || !chosen || missingName}>
        {saving ? 'Saving…' : onCancel ? 'Save character' : 'Save and enter lobby'}
      </button>
      {onCancel && <button type="button" className="clover-button clover-quiet" disabled={saving} onClick={onCancel}>Cancel</button>}
    </form>
  </>;
}
