// The Black Clover story campaign.
//
// To use your own script, edit the lines here. Each chapter has the lines shown
// before the duel, after a win and after a loss. `who` is the speaker's name;
// "Narrator" has no portrait. The dialogue below was written for DonKE and
// follows the order of the early story arcs.
import { packAsset } from '../../season/helpers/packAsset';
import { ROYAL_TRIALS_PACK } from '../content/royalTrials';
import type { Campaign, FightVideo } from '../types';

// Yuno's sets and motion comics are kept in the season media bucket.
const yunoSet = (chapter: string) => packAsset(ROYAL_TRIALS_PACK, 'yuno_' + chapter + '_stage');
const yunoClip = (chapter: string, title: string): FightVideo => ({
  title,
  src: packAsset(ROYAL_TRIALS_PACK, 'yuno_' + chapter + '_fight'),
  poster: packAsset(ROYAL_TRIALS_PACK, 'yuno_' + chapter + '_still'),
});

export const campaign: Campaign = [
  {
    id: 'asta', name: 'Asta', magic: 'Anti-Magic', portrait: 'ember',
    summary: 'Born without magic. Aims to be the Wizard King anyway.',
    chapters: [
      {
        id: 'chains', title: 'The Grimoire and the Chains', place: 'Hage village', level: 'easy', stage: 'hage',
        rivals: ['Revchi'], fight: { title: 'Revchi vs Asta', file: 'revchi-vs-asta' },
        before: [
          { who: 'Narrator', text: 'Grimoire day in Hage. Yuno received a rare four-leaf grimoire. Asta received nothing.' },
          { who: 'Revchi', text: 'A four-leaf grimoire will fetch a fortune. Walk away, boy with no magic.', attack: true },
          { who: 'Asta', text: 'Let him go! Nobody gets to beat my rival before I do.', voice: 'chains-before-1' },
          { who: 'Yuno', text: 'Asta, run. His chains seal magic.' },
          { who: 'Asta', text: 'Lucky me. I don’t have any!', voice: 'chains-before-2' },
          { who: 'Narrator', text: 'A worn five-leaf grimoire answers him. A great black sword rises from its pages.' },
          { who: 'Asta', text: 'Giving up is the one thing I never learned!', attack: true, voice: 'chains-before-3' },
        ],
        win: [
          { who: 'Revchi', text: 'My chains... a magicless brat broke them?' },
          { who: 'Yuno', text: 'Don’t get comfortable. I’m going to be the Wizard King.' },
          { who: 'Asta', text: 'Not if I get there first!', voice: 'chains-win-1' },
        ],
        lose: [
          { who: 'Revchi', text: 'Stay down. Dreams are for people with mana.' },
          { who: 'Asta', text: 'I’m not done. One more round!', voice: 'chains-lose-1' },
        ],
      },
      {
        id: 'exam', title: 'The Magic Knights Exam', place: 'Royal capital', level: 'easy',
        stage: 'exam', rivals: ['Sekke'], fight: { title: 'Asta vs Sekke', file: 'asta-vs-sekke' },
        before: [
          { who: 'Narrator', text: 'Six months later, the captains of the Magic Knights watch this year’s entrance exam.' },
          { who: 'Sekke', text: 'Hey, buddy! Let’s go easy on each other. You can’t even fly a broom.' },
          { who: 'Asta', text: 'I can swing a sword. Watch closely.', attack: true, voice: 'exam-before-1' },
          { who: 'Sekke', text: 'My bronze magic will make sure everyone watches you fall.', attack: true },
          { who: 'Yami', text: 'A runt with no mana... and he isn’t shaking. Interesting.' },
        ],
        win: [
          { who: 'Sekke', text: 'M-my bronze barrier!' },
          { who: 'Yami', text: 'Kid. You’re joining the Black Bulls.' },
          { who: 'Asta', text: 'The worst squad in the kingdom? ...I’ll take it!', voice: 'exam-win-1' },
        ],
        lose: [
          { who: 'Sekke', text: 'See, buddy? Know your place.' },
          { who: 'Asta', text: 'The exam isn’t over. Again!', voice: 'exam-lose-1' },
        ],
      },
      {
        id: 'saussy', title: 'Trouble in Saussy', place: 'Saussy village', level: 'medium',
        stage: 'saussy', rivals: ['Heath', 'Ice Mage'], fight: { title: 'Asta vs Heath and the Ice Mage', file: 'asta-vs-heath' },
        before: [
          { who: 'Narrator', text: 'A simple first mission near Saussy. Then ice begins to swallow the village.' },
          { who: 'Noelle', text: 'Don’t expect me to carry you.' },
          { who: 'Heath', text: 'Freeze every last one. Their mana belongs to us.', attack: true },
          { who: 'Asta', text: 'Touch them and you answer to the Black Bulls!', attack: true, voice: 'saussy-before-1' },
        ],
        win: [
          { who: 'Heath', text: 'Beaten... by someone with no magic?' },
          { who: 'Noelle', text: 'Not bad. For you.' },
          { who: 'Asta', text: 'Protecting people is the job!', voice: 'saussy-win-1' },
        ],
        lose: [
          { who: 'Heath', text: 'Cold, isn’t it?' },
          { who: 'Noelle', text: 'Get up, Bakasta. They’re still in danger.' },
          { who: 'Asta', text: 'I can still stand. We get them out together.', voice: 'saussy-lose-1' },
        ],
      },
      {
        id: 'dungeon', title: 'The Dungeon', place: 'Border dungeon', level: 'hard',
        stage: 'dungeon', rivals: ['Mars', 'Lotus'], fight: { title: 'Asta vs Mars and Lotus', file: 'asta-vs-mars' },
        before: [
          { who: 'Narrator', text: 'A dungeon appears at the border. The Black Bulls and the Golden Dawn race the Diamond Kingdom inside.' },
          { who: 'Yuno', text: 'You’re late.' },
          { who: 'Mars', text: 'My orders are clear. The treasure hall belongs to the Diamond Kingdom.', attack: true },
          { who: 'Lotus', text: 'Run along home, children.', attack: true },
          { who: 'Asta', text: 'We came this far. We’re taking the whole thing!', attack: true, voice: 'dungeon-before-1' },
        ],
        win: [
          { who: 'Mars', text: 'Why do you keep standing?' },
          { who: 'Yuno', text: 'Because he is too stubborn to fall.' },
          { who: 'Asta', text: 'Next stop: Wizard King!', voice: 'dungeon-win-1' },
        ],
        lose: [
          { who: 'Mars', text: 'Mana decides every battle.' },
          { who: 'Yuno', text: 'On your feet, Asta. Together this time.' },
          { who: 'Asta', text: 'Right. Watch my back this time.', voice: 'dungeon-lose-1' },
        ],
      },
    ],
  },
  {
    id: 'yuno', name: 'Yuno', magic: 'Wind Magic', portrait: 'storm',
    summary: 'A four-leaf grimoire, a calm head and one rival to beat.',
    chapters: [
      {
        id: 'night', title: 'The Night in Hage', place: 'Hage village', level: 'easy', stage: 'hage',
        rivals: ['Revchi'],
        set: yunoSet('night'), fight: yunoClip('night', 'Yuno vs Revchi'),
        before: [
          { who: 'Narrator', text: 'Grimoire night, from Yuno’s side. Chains close around him before he can open the book.' },
          { who: 'Revchi', text: 'A four-leaf grimoire, wasted on an orphan.', attack: true },
          { who: 'Yuno', text: 'Take your hands off it.' },
          { who: 'Asta', text: 'Yuno! Hold on, I’m coming!', attack: true },
          { who: 'Yuno', text: 'He came for me. So I won’t lose in front of him.' },
        ],
        win: [
          { who: 'Revchi', text: 'This wind... it’s too much!' },
          { who: 'Yuno', text: 'Asta. First one to the top wins.' },
        ],
        lose: [
          { who: 'Revchi', text: 'Hand it over.' },
          { who: 'Yuno', text: 'The wind hasn’t stopped. Again.' },
        ],
      },
      {
        id: 'candidate', title: 'The Golden Candidate', place: 'Royal capital', level: 'easy',
        rivals: ['Salim'],
        set: yunoSet('candidate'), fight: yunoClip('candidate', 'Yuno vs Salim'),
        before: [
          { who: 'Narrator', text: 'The entrance exam. Every captain wants a look at the four-leaf grimoire.' },
          { who: 'Salim', text: 'A peasant with four leaves? Let me show them what noble magic looks like.' },
          { who: 'Yuno', text: 'Show them quickly, then.' },
        ],
        win: [
          { who: 'Salim', text: 'In a single exchange?' },
          { who: 'William', text: 'The Golden Dawn welcomes you, Yuno.' },
        ],
        lose: [
          { who: 'Salim', text: 'As expected of a commoner.' },
          { who: 'Yuno', text: 'I’m only getting started.' },
        ],
      },
      {
        id: 'place', title: 'Earn Your Place', place: 'Golden Dawn headquarters', level: 'medium',
        rivals: ['Klaus', 'Senior Knight'],
        set: yunoSet('place'), fight: yunoClip('place', 'Yuno vs Klaus'),
        before: [
          { who: 'Klaus', text: 'A commoner in the Golden Dawn must prove he belongs.' },
          { who: 'Mimosa', text: 'Klaus, please be kind to him.' },
          { who: 'Yuno', text: 'No need. I’ll earn it.' },
        ],
        win: [
          { who: 'Klaus', text: 'Hmph. Adequate.' },
          { who: 'Mimosa', text: 'From him, that is very high praise!' },
        ],
        lose: [
          { who: 'Klaus', text: 'Talent alone is not enough here.' },
          { who: 'Yuno', text: 'Then I’ll add practice. One more.' },
        ],
      },
      {
        id: 'dungeon', title: 'The Dungeon', place: 'Border dungeon', level: 'hard',
        rivals: ['Mars', 'Lotus'],
        set: yunoSet('dungeon'), fight: yunoClip('dungeon', 'Yuno vs Mars and Lotus'),
        before: [
          { who: 'Narrator', text: 'The Golden Dawn enters the border dungeon. The Diamond Kingdom is already inside.' },
          { who: 'Mars', text: 'My orders are clear. Leave or be removed.' },
          { who: 'Lotus', text: 'Such a young face for such a famous book.' },
          { who: 'Yuno', text: 'Asta is somewhere ahead. I don’t plan to arrive second.' },
        ],
        win: [
          { who: 'Mars', text: 'The wind itself fights for you.' },
          { who: 'Asta', text: 'Show-off! I’m beating you next time!' },
          { who: 'Yuno', text: 'You can try.' },
        ],
        lose: [
          { who: 'Lotus', text: 'Better luck in another life.' },
          { who: 'Yuno', text: 'This one will do. Again.' },
        ],
      },
    ],
  },
];
