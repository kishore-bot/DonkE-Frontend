export const themes = {
  crimson: { label: 'Crimson', accent: '#ff635c', glow: '#8b242e', model: '/models/crimson.glb' },
  tempest: { label: 'Tempest', accent: '#ffc668', glow: '#414291', model: '/models/tempest.glb' },
} as const;

export type ThemeId = keyof typeof themes;
