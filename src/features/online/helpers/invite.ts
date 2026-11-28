const CODE = /^[A-Za-z0-9_-]{8}$/;
const JOIN_PATH = /^\/join\/([A-Za-z0-9_-]{8})\/?$/;

/** Use the frontend mount path with the public origin and invite from the API. */
export function roomInviteUrl(url: string, base = import.meta.env.BASE_URL ?? '/'): string {
  if (base === '/') return url;
  const link = new URL(url);
  link.pathname = base;
  return link.href;
}

/** The room invite code in the page URL, from `?invite=` or a `/join/` path. */
export function browserInvite(
  { pathname, search }: Pick<Location, 'pathname' | 'search'>,
  base: string = import.meta.env.BASE_URL ?? '/',
): string {
  const query = new URLSearchParams(search).get('invite');
  if (query !== null) return CODE.test(query) ? query : '';
  // In a subfolder the join path sits below the base. A root-level link also counts.
  const path = pathname.startsWith(base) ? '/' + pathname.slice(base.length) : pathname;
  return JOIN_PATH.exec(path)?.[1] ?? '';
}
