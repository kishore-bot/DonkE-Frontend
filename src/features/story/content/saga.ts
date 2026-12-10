import { royalTrials } from './royalTrials';
import type { Hero, StoryChapter } from '../types';

export type SagaChapter = StoryChapter & { heroId: Hero['id'] };
type Exchange = [speaker: string, text: string];

function chapter(id: string, title: string, place: string, heroId: Hero['id'],
  level: StoryChapter['level'], rivals: string[], before: Exchange[], win: Exchange[], lose: Exchange[]): SagaChapter {
  const lines = (exchanges: Exchange[]) => exchanges.map(([who, text]) => ({ who, text }));
  return { id, title, place, heroId, level, rivals, before: lines(before), win: lines(win), lose: lines(lose) };
}

export const saga = [
  { id: 'eye', title: 'Eye of the Midnight Sun', chapters: [
    chapter('capital_after_dark', 'Capital After Dark', 'Royal capital rooftops', 'asta', 'medium', ['Rades', 'Valtos'], [
      ['Narrator', 'Lanterns go out along the capital wall. Asta takes the stairs two at a time.'],
      ['Rades', 'I closed the road. What are you still doing here?'],
      ['Asta', 'Opening it. People have places to be.'],
    ], [['Narrator', 'The evacuation route lights up again. A burned map points toward the coast.']],
    [['Asta', 'Keep the last lantern lit. I can still find my way back.']]),
    chapter('temple_current', 'The Temple Current', 'Seabed shrine', 'asta', 'medium', ['Vetto', 'Temple Guardian'], [
      ['Noelle', 'I can keep the water back long enough for one more push.'],
      ['Vetto', 'The current will wear you down. It always does.'],
      ['Asta', 'Then I’ll make the next move count.'],
    ], [['Noelle', 'We’re clear. Let me see your arms before you say you’re fine.']],
    [['Noelle', 'Back into the air pocket. We can read the current from there.']]),
    chapter('witches_red_thread', 'The Red Thread', 'Witches’ Forest', 'asta', 'hard', ['Witch Queen', 'Forest Sentinel'], [
      ['Narrator', 'Asta’s cursed arms bring the Bulls to the forest. The Queen puts a single spool on the table.'],
      ['Witch Queen', 'You can bargain for power. What will you spend?'],
      ['Vanessa', 'Keep the bargain. I’ve brought my own thread.'],
    ], [['Vanessa', 'There. A way home for every one of us. Follow the red line.']],
    [['Asta', 'My arms can wait. We’ll find a way through together.']]),
  ] },
  { id: 'royal', title: 'Royal Knights Trials', chapters: royalTrials.map(trial => ({
    id: 'chronicle_' + trial.id, title: trial.title, place: trial.place, heroId: 'asta' as const,
    level: trial.level, rivals: trial.rivals,
    before: [...trial.before.slice(0, trial.id === 'finale' ? 4 : 5),
      { who: 'Narrator', text: 'Empty your hand to move on to the next part of the chronicle.' }],
    win: trial.id === 'finale' ? [{ who: 'Zora', text: 'Well played. You earned that seat.' }, ...trial.win.slice(1)] : trial.win,
    lose: trial.id === 'finale' ? [...trial.lose.slice(0, 2), { who: 'Narrator', text: 'The bell will still be there on the next deal.' }] : trial.lose,
  })) },
  { id: 'elves', title: 'Elf Reincarnation', chapters: [
    chapter('ink_at_roll_call', 'Ink at Roll Call', 'Lantern Court annex', 'asta', 'easy', ['Klaus', 'Alecdora'], [
      ['Klaus', 'Stay beside me. I know everyone on this list.'],
      ['Asta', 'Then why did the list write you down twice?'],
      ['Narrator', 'The tournament stamp glows. Familiar knights answer to names Asta has never heard.'],
    ], [['Klaus', 'I remember dealing. The rest feels like reading someone else’s mail.']],
    [['Asta', 'I saw the ink move. Deal again. This time I’ll be watching.']]),
    chapter('hold_the_door', 'Hold the Door', 'Black Bulls repair hall', 'asta', 'medium', ['Luck', 'Gauche'], [
      ['Luck', 'I saved you the chair with all four legs.'],
      ['Narrator', 'For a moment, Luck’s shadow leans toward a different table.'],
      ['Asta', 'I’m leaving the door open. You can find your way back.'],
    ], [['Luck', 'Did I move your chair?'], ['Asta', 'A little. Help me put it back.']],
    [['Asta', 'You can keep the good chair for a minute. I’ll deal again.']]),
    chapter('bridge_of_two_names', 'Bridge of Two Names', 'Royal aqueduct', 'yuno', 'hard', ['Langris', 'Shiren', 'Hamon'], [
      ['Finral', 'He asked me to come. He used my name this time.'],
      ['Langris', 'You don’t need an invitation to stand with me.'],
      ['Yuno', 'Then say his name again when the other voice answers.'],
    ], [['Langris', 'I heard you through it. That was the irritating part.'], ['Finral', 'Good. I’ll be irritating right here.']],
    [['Finral', 'Let’s give him room. This bridge goes both ways.']]),
    chapter('names_in_the_margin', 'Names in the Margin', 'Shadow Palace records vault', 'asta', 'hard', ['Patri', 'Zagred'], [
      ['Patri', 'The old roster has names your royal records left out.'],
      ['Zagred', 'Leave them out a little longer. It has been useful to me.'],
      ['Asta', 'We’re keeping the whole page. You can give up your chair.'],
    ], [['Narrator', 'The palace falls still. The survivors carry the recovered names home.']],
    [['Asta', 'Keep your finger on the page. We’re going back in.']]),
  ] },
  { id: 'spade', title: 'Spade Kingdom Raid', chapters: [
    chapter('heart_under_siege', 'Heart Under Siege', 'Heart Kingdom waterways', 'asta', 'medium', ['Vanica', 'Megicula'], [
      ['Noelle', 'Get everyone behind the water gates. I know who just came through.'],
      ['Vanica', 'You came all this way to protect people? How thoughtful.'],
      ['Asta', 'I’ll hold this crossing. Noelle, take the far bank.'],
    ], [['Noelle', 'The crossing is clear. Remember what they can do. We’ll meet them again.']],
    [['Asta', 'Get the gates closed. We have another route.']]),
    chapter('captains_taken', 'The Empty Captain’s Seat', 'Clover Kingdom field shelter', 'yuno', 'hard', ['Zenon', 'Dante'], [
      ['Narrator', 'The Dark Triad takes Yami and William. The two squads meet beneath a single tent.'],
      ['Yuno', 'The captains still have places at this table. Mark down where they were taken.'],
      ['Nacht', 'Spade. Get a clear route before you worry about the throne room.'],
    ], [['Yuno', 'Route marked. I’m bringing our captain back.']],
    [['Nacht', 'The map’s still here. Look for an opening they can’t close.']]),
    chapter('equal_terms', 'On Equal Terms', 'Nacht’s ritual chamber', 'asta', 'medium', ['Liebe'], [
      ['Nacht', 'The ritual is ready. Decide what kind of bargain you’re making.'],
      ['Liebe', 'I already know what people do when they get the upper hand.'],
      ['Asta', 'Then we can start with both hands on the table. No fine print.'],
    ], [['Liebe', 'Equal terms, then. And we go get your captain.']],
    [['Asta', 'Still equal terms. One more deal?']]),
    chapter('spade_resistance', 'Lights Beneath the Snow', 'Spade resistance passage', 'yuno', 'medium', ['Spade Guard', 'Dark Disciple'], [
      ['Resistance Scout', 'Three lights means the villagers are through. We only have two.'],
      ['Yuno', 'Light the last one when I reach the arch. Everyone follows it.'],
      ['Narrator', 'For the first time since learning where he was born, Yuno steps onto Spade soil.'],
    ], [['Resistance Scout', 'Three lights. The road to the castle is yours.']],
    [['Yuno', 'Keep the lamps low. The people come first.']]),
    chapter('union_at_the_gate', 'Union at the Gate', 'Qlipoth threshold', 'asta', 'hard', ['Lilith', 'Naamah', 'Dark Disciple'], [
      ['Liebe', 'You feel that? Good. It means we both get a say.'],
      ['Asta', 'Then on my count. Or yours. Just pick one.'],
      ['Narrator', 'Their Devil Union takes shape as the rescue team works behind them.'],
    ], [['Liebe', 'The threshold is clear. Keep going while we’ve got it.']],
    [['Asta', 'We rushed it. Let’s take the same breath this time.']]),
    chapter('curse_below_the_gate', 'The Curse Below the Gate', 'Spade Castle water stair', 'asta', 'hard', ['Vanica', 'Megicula'], [
      ['Noelle', 'The curse is holding the stair. I need a way past it, just for a breath.'],
      ['Megicula', 'You make a very small shield for so many people.'],
      ['Asta', 'Noelle, take the opening. I’ll keep the stairs clear.'],
    ], [['Noelle', 'The curse broke. Stay here a second. I want to remember what the quiet feels like.']],
    [['Noelle', 'Back up one stair. I can hold it while you reset.']]),
    chapter('star_against_bone', 'A Star Through the Bone', 'Spade Castle north gallery', 'yuno', 'hard', ['Zenon'], [
      ['Zenon', 'Every exit you can see belongs to me.'],
      ['Yuno', 'I only needed somewhere to put a star.'],
      ['Narrator', 'A single point of light opens a line through the gallery.'],
    ], [['Yuno', 'The north gallery is clear. Send the rescue team through.']],
    [['Yuno', 'I still know where the star should go. Deal again.']]),
    chapter('dawn_over_spade', 'Dawn Over Spade', 'Broken Qlipoth courtyard', 'asta', 'hard', ['Lucifero'], [
      ['Yami', 'I leave you alone for a little while and the whole place needs a new roof.'],
      ['Liebe', 'Get the captains across the courtyard. We’ve got one last opening.'],
      ['Asta', 'Clear the table and get everyone home. That’s the job.'],
    ], [['Yami', 'Everyone’s through. Come on, kid. The road home is long.'],
        ['Narrator', 'The gate falls quiet as dawn reaches the courtyard. The resistance lights the third lantern.']],
    [['Asta', 'The others are counting on us. Liebe, take another breath with me.']]),
  ] },
] as const;

export const sagaChapters = saga.flatMap<SagaChapter>(arc => arc.chapters);
