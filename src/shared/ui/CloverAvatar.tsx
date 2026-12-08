import { asset } from '../helpers/asset';

export function CloverAvatar({ name, player = false, src }: { name: string; player?: boolean; src?: string }) {
  const image = src ?? (player ? asset('/art/clover-avatar.webp') : undefined);
  return <span className="clover-avatar" aria-hidden="true">
    {image ? <img decoding="async" src={image} alt="" /> : Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '•'}
  </span>;
}
