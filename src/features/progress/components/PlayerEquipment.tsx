import { createContext, useContext, type ReactNode } from 'react';
import { loadCatalog } from '../api/progress';
import { useProgressResource } from '../hooks/useProgressResource';
import type { Item } from '../types';
import './equipment.css';

function useCatalog(token?: string) {
  return useProgressResource(token, loadCatalog);
}
const CatalogContext = createContext<ReturnType<typeof useCatalog> | undefined>(undefined);

export function PlayerEquipment({ token, children }: { token?: string; children: ReactNode }) {
  const catalog = useCatalog(token);
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function usePlayerCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error('Player equipment provider is missing');
  return catalog;
}

function equipped(items: Item[] | undefined, slot: string) {
  return items?.find(item => item.slot === slot && item.equipped);
}

export function PlayerLoadout({ compact = false }: { compact?: boolean }) {
  const { data } = usePlayerCatalog();
  const title = equipped(data, 'title');
  const back = equipped(data, 'card_back');
  const frame = equipped(data, 'frame');
  if (!title && !back && (compact || !frame)) return null;
  return <span className="player-loadout" aria-label="Equipped cosmetics">
    {back && <span className="player-card-back" data-sku={back.sku} role="img" aria-label={back.label} title={back.label} />}
    <span>{title && <strong>{title.label}</strong>}
      {!compact && back && <small>{back.label}</small>}
      {!compact && frame && <small>{frame.label}</small>}
    </span>
  </span>;
}

export function usePlayerFrame() {
  return equipped(usePlayerCatalog().data, 'frame')?.sku;
}

export function usePlayerCardSkin() {
  const { data } = usePlayerCatalog();
  return data?.find(item => item.slot === 'card_skin' && item.owned && item.equipped)?.sku;
}
