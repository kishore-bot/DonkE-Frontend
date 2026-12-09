export type Item = { sku: string; label: string; slot: string; price: number; owned: boolean; equipped: boolean; available: boolean; festival?: string | null };
export type Achievement = { key: string; title: string; description: string; progress: number; target: number; unlocked_at: string | null };
export type Season = {
  season: { id: string; theme: string; ends_at?: string; pack_key: string | null };
  points: number;
  /** Coins saved this season, paid out when it closes. */
  bank?: number;
  stars: number;
  tiers: { tier: number; points: number; coins: number; reward?: string | null; claimed: boolean }[];
  perks?: { key: string; title: string; tier: number; active: boolean }[];
  weekly: { key: string; title: string; progress: number; target: number; claimed: boolean }[];
  bonus: { tier: number; stars: number; reward: string; claimed: boolean }[];
};
export type Standing = { player_id: string; display_name?: string | null; points: number; peak_mmr: number };
export type Gift = {
  kind: 'tiers' | 'weekly' | 'bonus'; key: string; title: string; week: string | null; act: number | null;
  coins: number; points: number; cosmetic: string | null; claimed: boolean;
};
export type SeasonGifts = { season_id: string; title: string; claim_deadline: string; gifts: Gift[] };
