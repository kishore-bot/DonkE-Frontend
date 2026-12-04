import { CloverIcon, type CloverMark } from '../../../shared/ui/CloverIcon';
import { updateItem } from '../api/progress';
import type { Item } from '../types';

const itemIcons: Record<string, CloverMark> = { emote: 'emote', card_back: 'cards', card_skin: 'cards', frame: 'character', title: 'crest' };

export function Store({ token, coins, catalog, packedSeason, seasonKnown, onCampaign, busy, run, reload }: {
  token: string; coins: number; catalog: Item[]; packedSeason: boolean; seasonKnown: boolean; onCampaign: () => void;
  busy: boolean; run: (work: () => Promise<void>) => Promise<void>; reload: () => void;
}) {
  return <section className="panel"><h2><CloverIcon name="coin" />Store</h2><p>Balance: {coins} coins</p>
    <p>Online matches earn up to 100 match coins per day. The limit resets at 00:00 UTC. Achievement and season rewards are separate.</p>
    {packedSeason && <button onClick={onCampaign}>Choose a story emote</button>}
    {catalog.length ? <ul className="player-list store-items">{catalog.map(item => <li key={item.sku}>
      <CloverIcon name={itemIcons[item.slot] ?? 'crest'} />
      <span><strong>{item.label}</strong><small>{item.slot.replaceAll('_', ' ')} · {item.owned ? 'Owned' : item.price + ' coins'}</small>
        {!item.owned && !item.available && item.festival && <small>Returns for {item.festival}</small>}
        {!item.owned && item.available && coins < item.price && <small>Need {item.price - coins} more coins</small>}</span>
      {!(packedSeason && item.slot === 'emote' && item.owned) && (
        <button disabled={busy || item.equipped || (item.slot === 'emote' && item.owned && !seasonKnown) || (!item.owned && (!item.available || coins < item.price))} onClick={() => void run(async () => {
          await updateItem(token, item.sku, item.owned);
          reload();
        })}>{item.equipped ? 'Equipped' : item.owned ? 'Equip' : item.available ? 'Buy' : 'Unavailable'}</button>
      )}
    </li>)}</ul> : <p>No items in the store.</p>}
  </section>;
}
