import { CloverIcon, type CloverMark } from '../../../shared/ui/CloverIcon';
import { updateItem } from '../api/progress';
import type { Item } from '../types';

const itemIcons: Record<string, CloverMark> = { emote: 'emote', card_back: 'cards', card_skin: 'cards', profile_frame: 'character' };

export function Store({ token, coins, catalog, packedSeason, busy, run, reload }: {
  token: string; coins: number; catalog: Item[]; packedSeason: boolean;
  busy: boolean; run: (work: () => Promise<void>) => Promise<void>; reload: () => Promise<void>;
}) {
  return <section className="panel"><h2><CloverIcon name="coin" />Store</h2><p>Balance: {coins} coins</p>
    {packedSeason && <p>Choose your story emote in Play.</p>}
    {catalog.length ? <ul className="player-list store-items">{catalog.map(item => <li key={item.sku}>
      <CloverIcon name={itemIcons[item.slot] ?? 'crest'} />
      <span><strong>{item.label}</strong><small>{item.slot.replaceAll('_', ' ')} · {item.owned ? 'Owned' : item.price + ' coins'}</small></span>
      {!(packedSeason && item.slot === 'emote' && item.owned) && (
        <button disabled={busy || item.equipped || (!item.owned && (!item.available || coins < item.price))} onClick={() => void run(async () => {
          await updateItem(token, item.sku, item.owned);
          await reload();
        })}>{item.equipped ? 'Equipped' : item.owned ? 'Equip' : item.available ? 'Buy' : 'Unavailable'}</button>
      )}
    </li>)}</ul> : <p>No items in the store.</p>}
  </section>;
}
