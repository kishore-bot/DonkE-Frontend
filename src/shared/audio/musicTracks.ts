import type { MusicScene } from './music';

/**
 * Recorded music, if you have the rights to ship it: add the file under
 * public/audio/music/ and list it here, for example `table: '/audio/music/table.ogg'`.
 * Scenes without an entry play the built-in synthesized score.
 */
export const musicTracks: Partial<Record<Exclude<MusicScene, 'off'>, string>> = {};
