export type CloverMark = 'clover' | 'book' | 'crest' | 'friends' | 'character' | 'spade' | 'replay' | 'blades'
  | 'chat' | 'emote' | 'hint' | 'lock' | 'crown' | 'cards' | 'clock' | 'coin';

export function CloverIcon({ name }: { name: CloverMark }) {
  return <span className="clover-icon" data-icon={name} aria-hidden="true" />;
}
