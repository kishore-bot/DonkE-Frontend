import { CloverIcon, type CloverMark } from './CloverIcon';
import { ManaAtmosphere, type ManaCharacter } from './ManaAtmosphere';

export function CloverHeading({ title, description, icon = 'clover', art = 'castle', character, characterArt }: {
  title: string; description?: string; icon?: CloverMark; art?: 'castle' | 'asta' | 'archive'; character?: ManaCharacter; characterArt?: string;
}) {
  return <header className="clover-heading" data-art={art}>
    {character && <ManaAtmosphere character={character} portrait art={characterArt} />}
    <CloverIcon name={icon} />
    <h1>{title}</h1>
    {description && <p>{description}</p>}
  </header>;
}
