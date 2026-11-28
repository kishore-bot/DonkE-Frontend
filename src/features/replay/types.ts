export type MatchAnalysis = {
  decisions: number;
  accuracy: number;
  mistakes: { move: number; played: string; best: string; played_rate: number; best_rate: number }[];
  tips: { move: number; text: string }[];
};
