import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { asset } from '../../../shared/helpers/asset';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { characterArt, MatchCharacterAvatar } from '../../table/components/MatchCharacterAvatar';
import { TableReaction } from '../../table/components/TableReaction';
import { updateItem } from '../api/progress';
import { dailyOffers, shopCategories, shopCharacter, shopCharacters, shopSlot, type ShopCategory } from '../helpers/store';
import type { Item, Season } from '../types';
import './store.css';

const coinsText = new Intl.NumberFormat().format;
const coinLabel = (coins: number) => coinsText(coins) + ' coins';
const emptyCatalog: Item[] = [];

function ItemArt({ item }: { item: Item }) {
  const [, icon] = shopSlot(item.slot);
  return <span className="store-item-art" data-slot={item.slot} aria-hidden="true">
    {item.slot === 'card_back' ? <span className="player-card-back" data-sku={item.sku} />
      : item.slot === 'frame' ? <span className="store-frame-swatch" data-player-frame={item.sku}><CloverIcon name={icon} /></span>
      : <CloverIcon name={icon} />}
  </span>;
}

function StoreItem({ item, coins, busy, storyEmotes, seasonKnown, onBuy, onEquip, onCampaign }: {
  item: Item; coins?: number; busy: boolean; storyEmotes: boolean; seasonKnown: boolean;
  onBuy: (card: HTMLElement | null) => void; onEquip: () => void; onCampaign: () => void;
}) {
  const [preview, setPreview] = useState(0);
  const previewButton = useRef<HTMLButtonElement>(null);
  const [slot] = shopSlot(item.slot);
  const character = shopCharacter(item.sku);
  const shortfall = coins === undefined ? undefined : Math.max(item.price - coins, 0);
  const storyEquip = item.owned && item.slot === 'emote' && storyEmotes;
  const status = item.equipped ? 'Equipped' : item.owned ? 'Owned'
    : !item.available ? (item.festival ? 'Returns for ' + item.festival : 'Unavailable')
    : shortfall ? 'Need ' + coinsText(shortfall) + ' more coins' : undefined;
  return <li className="store-item">
    <ItemArt item={item} />
    <div className="store-item-copy">
      <p className="store-item-slot">{slot}</p>
      <strong>{item.label}</strong>
      {!item.owned && <span className="store-item-price"><CloverIcon name="coin" />{coinLabel(item.price)}</span>}
      {status && <small data-owned={item.owned}>{status}</small>}
    </div>
    <div className="store-item-controls">
      {item.slot === 'emote' && <button ref={previewButton} type="button" aria-label={'Preview ' + item.label} aria-expanded={preview > 0}
        onClick={() => setPreview(value => value + 1)}>Preview</button>}
      {!item.equipped && (storyEquip
        ? <button type="button" onClick={onCampaign}>Story loadout</button>
        : item.owned
          ? <button type="button" disabled={busy || (item.slot === 'emote' && !seasonKnown)} onClick={onEquip}>Equip</button>
          : item.available && <button type="button" className="primary" aria-label={'Buy ' + item.label}
            disabled={busy || shortfall !== 0} onClick={event => onBuy(event.currentTarget.closest('li'))}>Buy</button>)}
    </div>
    {preview > 0 && <div className="store-preview" aria-label="Table reaction preview">
      <TableReaction key={preview} sku={item.sku} label={item.label} player="You"
        character={character?.id} performer={character?.name} />
      <button type="button" aria-label={'Close preview of ' + item.label} onClick={() => {
        setPreview(0);
        previewButton.current?.focus();
      }}>Close</button>
    </div>}
  </li>;
}

function PurchaseSheet({ token, item, coins, onDismiss, onPurchase }: {
  token: string; item: Item; coins?: number; onDismiss: () => void; onPurchase: (item: Item) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { run, busy, error } = useApiAction();
  // Opened during the commit, so a container transform captures the open sheet.
  useLayoutEffect(() => {
    const node = dialog.current!;
    if (!node.open) node.showModal();
    return () => { if (node.open) node.close(); };
  }, []);
  const remaining = coins === undefined ? undefined : coins - item.price;
  const canBuy = item.available && !item.owned && remaining !== undefined && remaining >= 0;

  function dismiss() {
    dialog.current?.close();
    onDismiss();
  }

  function confirm() {
    if (!canBuy) return;
    void run(async () => {
      await updateItem(token, item.sku, false);
      dialog.current?.close();
      onPurchase(item);
    });
  }

  return <dialog ref={dialog} className="store-sheet" aria-label={'Buy ' + item.label}
    onCancel={event => { event.preventDefault(); if (!busy) dismiss(); }}>
    <header className="store-sheet-title"><ItemArt item={item} /><div>
      <h2>Buy {item.label}?</h2><p>{shopSlot(item.slot)[0]}</p>
    </div></header>
    <dl className="store-sheet-price">
      <div><dt>Price</dt><dd>{coinLabel(item.price)}</dd></div>
      {canBuy && <div><dt>Balance after purchase</dt><dd>{coinLabel(remaining)}</dd></div>}
    </dl>
    {!canBuy && <p role="status">{remaining !== undefined && remaining < 0
      ? 'Need ' + coinsText(-remaining) + ' more coins' : 'This offer is currently unavailable.'}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <div className="store-sheet-actions">
      <button type="button" autoFocus disabled={busy} onClick={dismiss}>Cancel</button>
      <ExpressivePressable className="clover-button clover-primary" feedback="confirm" disabled={busy || !canBuy}
        onPress={confirm}>{busy ? 'Buying…' : 'Confirm purchase'}</ExpressivePressable>
    </div>
  </dialog>;
}

export function Store({ token, coins, catalog: inventory, season, onCampaign, onRewards, reload }: {
  token: string; coins?: number; catalog?: Item[]; season?: Season | null;
  onCampaign: () => void; onRewards: () => void; reload: () => void;
}) {
  const catalog = inventory ?? emptyCatalog;
  const [category, setCategory] = useState<ShopCategory>('featured');
  const [character, setCharacter] = useState<(typeof shopCharacters)[number]>();
  const [selection, setSelection] = useState<Item>();
  const [receipt, setReceipt] = useState('');
  const [rotationTime, setRotationTime] = useState(Date.now);
  const { run, busy, error } = useApiAction();
  useEffect(() => {
    const dayLength = 86_400_000;
    const timer = window.setTimeout(() => {
      setRotationTime(Date.now());
      reload();
    }, dayLength - Date.now() % dayLength);
    return () => window.clearTimeout(timer);
  }, [reload, rotationTime]);
  /** The tapped card grows into the purchase sheet (an M3 container transform). */
  function openSheet(item: Item, card: HTMLElement | null) {
    const doc = document as Document & { startViewTransition?: (update: () => void) => unknown };
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!card || !doc.startViewTransition || still) { setSelection(item); return; }
    card.style.viewTransitionName = 'store-pick';
    doc.startViewTransition(() => {
      card.style.viewTransitionName = '';
      flushSync(() => setSelection(item));
    });
  }
  const rotation = dailyOffers(catalog, rotationTime);
  const collection = catalog.filter(item => item.owned && !rotation.includes(item));
  const visible = category === 'featured' ? rotation : category === 'characters'
    ? catalog.filter(item => character && shopCharacter(item.sku)?.id === character.id)
    : catalog.filter(item => item.slot === category);
  const upcoming = season?.tiers.filter(tier => !tier.claimed && tier.reward === category) ?? [];
  const itemCards = (items: Item[]) => <ul className="store-grid">{items.map(item => <StoreItem key={item.sku}
    item={item} coins={coins} busy={busy} storyEmotes={Boolean(season?.season.pack_key)} seasonKnown={season !== undefined}
    onBuy={card => { setReceipt(''); openSheet(item, card); }} onCampaign={onCampaign}
    onEquip={() => void run(async () => { await updateItem(token, item.sku, true); reload(); })} />)}</ul>;

  return <section className="realm-store" aria-labelledby="store-heading">
    <header className="store-header">
      <h2 id="store-heading">Store</h2>
      {coins !== undefined && <span className="store-balance" title={'Balance: ' + coinLabel(coins)}>
        <CloverIcon name="coin" /><span className="store-balance-label">Balance: </span>{coinLabel(coins)}
      </span>}
    </header>
    {receipt && <p className="store-receipt" role="status"><CloverIcon name="crest" />{receipt}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {category === 'featured' && <div className="store-hero" style={{
      '--shop-cover': 'url(' + asset('/art/clover-challenge.webp') + ')',
    } as CSSProperties}>
      <div>
        {season && <p>{season.season.theme}</p>}
        <h3>Character collections</h3>
      </div>
      <button type="button" onClick={() => { setCharacter(undefined); setCategory('characters'); }}>View characters</button>
    </div>}
    <div className="store-categories" role="group" aria-label="Store categories">
      {shopCategories.map(([id, label]) => <ExpressivePressable key={id} className="clover-button" feedback="tap"
        pressed={id === category} onPress={() => { setCharacter(undefined); setCategory(id); }}>{label}</ExpressivePressable>)}
    </div>

    {category === 'featured' && <div className="store-section-heading">
      <h3>Daily rotation</h3><small>Refreshes at 00:00 UTC</small>
    </div>}
    {category === 'characters' && (character
      ? <>
        <button type="button" className="store-back" onClick={() => setCharacter(undefined)}>‹ All characters</button>
        <div className="store-character-preview" data-theme={character.theme} style={{
          '--shop-arena': 'url(' + asset('/art/' + character.theme + '.webp') + ')',
        } as CSSProperties}>
          <MatchCharacterAvatar id={character.id} />
          <div><h3>{character.name}</h3><p>{character.power} · {character.theme}</p><small>Table seat preview</small></div>
          <CloverIcon name="spade" />
        </div>
      </>
      : <ul className="store-character-grid">{shopCharacters.map(hero => <li key={hero.id}>
        <button type="button" aria-label={hero.name} data-theme={hero.theme} onClick={() => setCharacter(hero)}>
          <img src={characterArt(hero.id)} alt="" loading="lazy" decoding="async" />
          <span><strong>{hero.name}</strong><small>{hero.power}</small></span>
        </button>
      </li>)}</ul>)}
    {visible.length ? itemCards(visible) : inventory && (category !== 'characters' || character) &&
      <p className="store-empty">{category === 'featured' ? 'No offers in today’s rotation.'
        : character ? 'No items in this character’s collection yet.' : 'No items in this category yet.'}</p>}
    {category === 'featured' && collection.length > 0 && <>
      <div className="store-section-heading"><h3>Your collection</h3></div>{itemCards(collection)}
    </>}
    {upcoming.length > 0 && <ul className="store-rewards">{upcoming.map(tier => <li key={tier.tier}>
      <CloverIcon name={shopSlot(category)[1]} />
      <span><strong>Season {shopSlot(category)[0].toLowerCase()}</strong><small>Unlock at tier {tier.tier}</small></span>
      <button type="button" onClick={onRewards}>View track</button>
    </li>)}</ul>}
    <p className="store-earn">Earn up to 100 match coins a day in online play.</p>
    {selection && <PurchaseSheet token={token} item={catalog.find(item => item.sku === selection.sku) ?? selection}
      coins={coins} onDismiss={() => setSelection(undefined)} onPurchase={item => {
        setSelection(undefined);
        setReceipt(item.label + ' added to your collection.');
        reload();
      }} />}
  </section>;
}
