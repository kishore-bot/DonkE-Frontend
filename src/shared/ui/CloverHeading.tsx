import { CloverIcon, type CloverMark } from './CloverIcon';

export function CloverHeading({ title, description, icon = 'clover', art = 'castle' }: {
  title: string; description?: string; icon?: CloverMark; art?: 'castle' | 'asta' | 'archive';
}) {
  return <header className="clover-heading" data-art={art}>
    <CloverIcon name={icon} />
    <h1>{title}</h1>
    {description && <p>{description}</p>}
  </header>;
}
