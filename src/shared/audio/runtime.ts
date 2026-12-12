// The audio stack as one lazy chunk. Import it only through startup.ts.
export { installAudio, unlockAudio } from './engine';
export { preloadAnnouncer } from './announcer';
export { setMusicScene, type MusicScene } from './music';
export { playControlSound } from './touchSound';
export { preloadSamples } from './samples';
export { watchDialogs } from './dialogSounds';
