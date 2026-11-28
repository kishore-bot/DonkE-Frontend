import { asset } from '../helpers/asset';

/** The two 3D scene looks: a light colour and the bundled model. */
export const themes = {
  crimson: { accent: '#ff635c', model: asset('/models/crimson.glb') },
  tempest: { accent: '#ffc668', model: asset('/models/tempest.glb') },
} as const;

export type ThemeId = keyof typeof themes;
