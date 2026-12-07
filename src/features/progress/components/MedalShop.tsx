import { useApiAction } from '../../../shared/hooks/useApiAction';
import { loadMedals, redeemMedals } from '../api/medals';
import { useProgressResource } from '../hooks/useProgressResource';
import { MatchCharacterAvatar, matchCharacter } from '../../table/components/MatchCharacterAvatar';

export function MedalShop({ token, onPurchase }: { token: string; onPurchase: () => void }) {
  const events = useProgressResource(token, loadMedals);
  const { run, busy, error } = useApiAction();
  if (events.error) return <section className="panel"><p role="alert">{events.error}</p><button onClick={events.refresh}>Retry medal shop</button></section>;
  if (!events.data) return <p role="status">Loading medal shop…</p>;
  return <>{events.data.map(event => {
    const ended = Date.now() >= Date.parse(event.ends_at);
    return <section className="panel event-track" key={event.season_id} aria-label="Medal shop">
      <h2>{event.title} · Medal shop</h2>
      <p><strong>{event.points} event {event.points === 1 ? 'point' : 'points'} · {event.medals} {event.medals === 1 ? 'medal' : 'medals'}</strong></p>
      {ended ? <small>Earning has ended.</small> : <><p>Each finished game earns 1 point and 1 medal. Every third point adds 2 bonus medals.</p>
        <progress aria-label="Progress to bonus medals" value={3-event.bonus_in} max={3} />
        <small>{event.bonus_in} more {event.bonus_in === 1 ? 'game' : 'games'} to the bonus.</small></>}
      <small>Redeem by <time dateTime={event.redeem_until}>{new Date(event.redeem_until).toLocaleString()}</time>. Afterward, each remaining medal converts to 1 coin.</small>
      {event.character_id ? <strong className="medal-hero"><MatchCharacterAvatar id={event.character_id} />
        {matchCharacter(event.character_id)?.name ?? event.character_id}</strong> : <p>Choose a character in the campaign or online lobby to see their offers.</p>}
      <ul className="player-list">{event.offers.map(offer => <li key={offer.sku}>
        <span><strong>{offer.title}</strong><small>{offer.sku.startsWith('charm:') ? 'Earn 1 extra medal per game as this hero during this event.' :
          offer.sku.endsWith(':emote') ? 'Permanent character emote' : 'Added to your coin wallet'}</small></span>
        <button disabled={busy || offer.owned || event.medals < offer.price || (ended && offer.sku.startsWith('charm:'))}
          aria-label={'Redeem ' + offer.title} onClick={() => void run(async () => {
            await redeemMedals(token, event.season_id, offer.sku);
            events.refresh(); onPurchase();
          })}>{offer.owned ? 'Redeemed' : offer.price + (offer.price === 1 ? ' medal' : ' medals')}</button>
      </li>)}</ul>
      {error && <p role="alert">{error}</p>}
    </section>;
  })}</>;
}
