export type StoryRoute = 'seal' | 'reef' | 'storm';
export type StoryObjective = { route: StoryRoute; count: number; target: number; met: boolean };
export const storyRouteLabels: Record<StoryRoute, string> = {
  seal: 'Escape after a successful called Strike',
  reef: 'Reef route · Escape with at most one pickup',
  storm: 'Storm route · Escape after landing a Strike',
};
export const isStoryRoute = (value: unknown): value is StoryRoute =>
  value === 'seal' || value === 'reef' || value === 'storm';
