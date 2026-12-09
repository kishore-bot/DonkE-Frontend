import type { StoryRoute } from '../../../domain/story';
import { packAsset } from '../../season/helpers/packAsset';
import type { StoryChapter } from '../types';

export const ROYAL_TRIALS_PACK = 'royal-trials-v1';
export const royalTrialRewards = new Map([
  [10, 'Referee’s Seal'], [20, 'Seat Earned'], [25, 'Trial Stamp'], [30, 'Final Bell'],
]);

export function isRoyalTrialsPreview() {
  return import.meta.env.DEV && new URLSearchParams(location.search).get('season-preview') === ROYAL_TRIALS_PACK;
}

export type RoyalTrial = StoryChapter & { route: StoryRoute; objective: string; epithet: string };

export const royalTrials: readonly RoyalTrial[] = [
  {
    id: 'trial', title: 'Room at the Table', place: 'Royal capital scorers’ gallery', level: 'easy',
    rivals: ['Sekke'], epithet: 'Bronze Stand-in', route: 'storm',
    objective: 'Land a Strike, then escape.',
    before: [
      { who: 'Narrator', text: 'A clerk sets out two chairs. The waiting line stretches down the stairs.' },
      { who: 'Sekke', text: 'The chair by the window is taken. I put my gloves on it.' },
      { who: 'Noelle', text: 'Remarkable. Shall we ask your gloves to play?' },
      { who: 'Asta', text: 'I’ll take the wobbly one. It already sounds like it’s cheering.' },
      { who: 'Sekke', text: 'Keep your eyes on my side of the table. That’s where the winning is.' },
      { who: 'Narrator', text: 'The clerk sets down a chipped brass seal. Land a Strike, then empty your hand.' },
    ],
    win: [
      { who: 'Sekke', text: 'Fine. The gloves and I concede the chair.' },
      { who: 'Noelle', text: 'Leave it where it is. The next person in line can sit.' },
      { who: 'Narrator', text: 'The clerk stamps the scorecard. One wedge of the seal leaves no mark.' },
    ],
    lose: [
      { who: 'Sekke', text: 'I’d offer a seat, but my gloves are celebrating.' },
      { who: 'Asta', text: 'Save me the wobbly one. I’m coming back.' },
      { who: 'Narrator', text: 'On the next deal, watch for a suit you can’t follow. That’s your chance to Strike.' },
    ],
  },
  {
    id: 'rival', title: 'Half a Step Apart', place: 'The glass footbridge', level: 'medium',
    rivals: ['Langris'], epithet: 'Spatial Prodigy', route: 'reef',
    objective: 'Escape after picking up at most one Strike pile.',
    before: [
      { who: 'Narrator', text: 'The second table is halfway across a footbridge. There is room to pass only if someone makes room.' },
      { who: 'Langris', text: 'I signed for one opponent. Why are you here, Finral?' },
      { who: 'Finral', text: 'To make sure the far end of the bridge is still there.' },
      { who: 'Mimosa', text: 'I checked. You can both cross it.' },
      { who: 'Langris', text: 'Then let’s see who needs to be carried.' },
      { who: 'Narrator', text: 'Get to the far side with an empty hand. You can pick up one Strike pile at most.' },
    ],
    win: [
      { who: 'Langris', text: 'You left the middle open. I thought it was a mistake.' },
      { who: 'Finral', text: 'It’s where the rest of us walk.' },
      { who: 'Narrator', text: 'Langris takes one step to the side. Finral crosses without opening a portal.' },
    ],
    lose: [
      { who: 'Langris', text: 'You made three plans at once. Pick one next time.' },
      { who: 'Finral', text: 'I’m still here. Take the time you need.' },
      { who: 'Narrator', text: 'A high card of the led suit can put the whole pile in your lap. Read the seats before committing it.' },
    ],
  },
  {
    id: 'finale', title: 'The Last Bell', place: 'Lantern Court', level: 'hard',
    rivals: ['Zora'], epithet: 'Trap Referee', route: 'seal',
    objective: 'Call a Strike, make it land, then escape.',
    before: [
      { who: 'Narrator', text: 'For the final, the stands go quiet. The clerk is missing, but the seal is on the table.' },
      { who: 'Zora', text: 'I put a bell under every chair. Only one of them’s a joke.' },
      { who: 'Noelle', text: 'You can explain that after we get everyone out of the stands.' },
      { who: 'Mimosa', text: 'The ink is warm. Did anyone see who signed this last line?' },
      { who: 'Zora', text: 'Call your cut before you make it. I want to hear you choose.' },
      { who: 'Narrator', text: 'Call a Strike when the table offers it. Make the call land, then escape.' },
    ],
    win: [
      { who: 'Zora', text: 'Good call. You picked a moment I couldn’t take back.' },
      { who: 'Mimosa', text: 'The scorecard just wrote a name. Nobody is holding the pen.' },
      { who: 'Narrator', text: 'The bell rings from the empty chair. The seal prints its missing wedge on its own.' },
    ],
    lose: [
      { who: 'Zora', text: 'The bell under my chair was the joke. Yours is just a bell.' },
      { who: 'Noelle', text: 'We can try again. I’ll wait right here.' },
      { who: 'Narrator', text: 'Wait until your card can make the Strike you intend to call. The bell will still be there.' },
    ],
  },
];

export function royalTrial(chapterId: string) {
  return royalTrials.find(chapter => chapter.id === chapterId);
}

/** Card skins whose card stock art is in this pack's bucket folder. */
const royalCardSkins = new Set([
  'asta_cinder_cut_skin', 'yuno_windfold_skin', 'noelle_tideglass_skin',
  'yami_after_hours_skin', 'black_bulls_workshop_skin', 'golden_dawn_daybreak_skin',
]);

export function cardSkinArt(sku: string | undefined) {
  return sku && royalCardSkins.has(sku) ? packAsset(ROYAL_TRIALS_PACK, sku) : undefined;
}

/** Rivals with a bucket portrait, keyed by the name used in chapter scripts. */
const royalPortraits = new Set(['Revchi', 'Heath', 'Mars', 'Lotus', 'Salim']);

export function rivalPortrait(name: string) {
  return royalPortraits.has(name) ? packAsset(ROYAL_TRIALS_PACK, name.toLowerCase() + '_portrait') : undefined;
}
