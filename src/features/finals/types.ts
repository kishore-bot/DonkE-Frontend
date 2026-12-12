export type FinalsStanding = {
  player_id: string; display_name: string; played: number; average: number; firsts: number;
  /** False until the player has `min_matches` finals matches. */
  ranked: boolean; champion: boolean;
};

/** The signed-in player's road to a season's title, and its finals standings. */
export type Finals = {
  title: string; opens_at: string; closes_at: string; open: boolean;
  online_points: number; online_target: number; chapters_cleared: number; chapters_total: number;
  qualified: boolean; min_matches: number; standings: FinalsStanding[];
};

export type Champion = { season_id: string; title: string; player_id: string; display_name: string };
