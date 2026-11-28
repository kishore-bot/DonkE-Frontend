const CODE = /^[A-Za-z0-9_-]{8}$/;
const JOIN_PATH = /^\/join\/([A-Za-z0-9_-]{8})\/?$/;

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
