import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { loadEmotes, saveEmote } from '../api/season';
import type { Character } from '../types';

import { loadPlaySetup } from '../../online/api/playSetup';
import { matchCharacter } from '../../table/components/MatchCharacterAvatar';
import { claim, loadSeasonGifts } from '../../progress/api/progress';
import { useProgressResource } from '../../progress/hooks/useProgressResource';
import { usePlayerCatalog } from '../../progress/components/PlayerEquipment';
import { eventReward, eventRewards } from '../../../domain/eventEmotes';
import { EventShowcase } from './EventShowcase';
import { StoryScene } from '../../story/components/StoryScene';

export function EmoteLoadout({ seasonId, token, packKey, character }: {
  seasonId: string; token: string; packKey: string; character?: Character;
}) {
  const [loadout, setLoadout] = useState<Awaited<ReturnType<typeof loadEmotes>>>();
  const gifts = useProgressResource(token, loadSeasonGifts);
  const setup = useProgressResource(token, loadPlaySetup);
  const onlineId = setup.data?.character_id;
  const online = setup.data?.season_cast.find(item => item.id === onlineId) ?? matchCharacter(onlineId);
  const [previewRole, setPreviewRole] = useState<'story' | 'table'>('story');
  const performer = (previewRole === 'table' ? online : character) ?? character ?? online;
  const [rewardPreview, setRewardPreview] = useState<string>();
  const catalog = usePlayerCatalog();
  const [signature, setSignature] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    void loadEmotes(seasonId, token)
      .then(result => { if (active) { setLoadout(result); setLoadError(false); } })
      .catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [seasonId, token, retry]);

  if (loadError) return <div className="story-progress">
    <p role="alert">Could not load season emotes.</p>
    <button onClick={() => setRetry(value => value + 1)}>Retry emotes</button>
  </div>;
  if (!loadout) return null;

  return <section className="story-progress" aria-label="Season emote">
    <h3>Event emotes</h3>
    {character && online && character.id !== online.id
      ? <label>Preview character <select value={previewRole} onChange={event => setPreviewRole(event.target.value === 'table' ? 'table' : 'story')}>
        <option value="story">{character.name} · Story</option><option value="table">{online.name} · Online table</option>
      </select></label>
      : <p>{performer ? 'Perform as ' + performer.name : 'Choose a character in the season roster or online lobby.'}</p>}
    <ul className="event-rewards">{eventRewards.map(reward => {
      const sku = [reward.prefix, seasonId, reward.key, 'emote'].join(':');
      const owned = loadout.options.some(option => option.sku === sku);
      const gift = gifts.data?.find(item => item.season_id === seasonId)?.gifts
        .find(item => item.kind === reward.kind && item.key === reward.key);
      return <li key={sku}>
        <span><strong>{reward.title}</strong><small>{reward.requirement}</small></span>
        <button disabled={!performer} aria-label={'Preview ' + reward.title} onClick={() => {
          setRewardPreview(sku); setSignature(value => value + 1);
        }}>Preview</button>
        {owned ? <small>Owned</small> : gift && !gift.claimed
          ? <button disabled={busy} onClick={() => void run(async () => {
            await claim(token, seasonId, gift.kind, gift.key);
            gifts.refresh();
            catalog.refresh();
            setRetry(value => value + 1);
          })}>Claim {reward.title}</button>
          : <small>{gift?.claimed ? 'Claimed' : gifts.data ? 'Locked' : '…'}</small>}
      </li>;
    })}</ul>
    {rewardPreview && performer && <div className="event-inspect" aria-label="Event reward preview">
      <EventShowcase key={signature} id={performer.id} name={performer.name} sku={rewardPreview} />
      {character?.id === performer.id && <StoryScene scene={{ pack_key: packKey, character }}
        motion={eventReward(rewardPreview)?.style === 'sash' ? 'salute' : 'flourish'} costume={eventReward(rewardPreview)?.style} signature={signature} />}
      <button onClick={() => { setRewardPreview(undefined); setSignature(0); }}>Close reward preview</button>
    </div>}
    {gifts.error && <button onClick={gifts.refresh}>Retry reward status</button>}
    <label>Story emote <select disabled={busy} value={loadout.selected.sku ?? ''} onChange={event => {
      const sku = event.currentTarget.value || null;
      void run(async () => { setLoadout(await saveEmote(seasonId, token, sku)); setSignature(0); setRewardPreview(undefined); });
    }}>
      {loadout.options.map(option => <option key={option.sku ?? 'standard'} value={option.sku ?? ''}>{eventReward(option.sku)?.title ?? option.title}</option>)}
    </select></label>
    <div className="season-actions">
      <button disabled={busy || !character} onClick={() => { setRewardPreview(undefined); setSignature(value => value + 1); }}>Preview emote</button>
      {signature > 0 && !rewardPreview && <button onClick={() => setSignature(0)}>Close emote preview</button>}
    </div>
    {signature > 0 && !rewardPreview && character && <div className="season-preview">
      {loadout.selected.sku && <EventShowcase key={signature} id={character.id} name={character.name} sku={loadout.selected.sku} />}
      <StoryScene key={character.id} scene={{ pack_key: packKey, character }} costume={eventReward(loadout.selected.sku)?.style} motion={loadout.selected.motion} signature={signature} />
    </div>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
