export function browserInvite({ pathname, search }: Pick<Location, 'pathname' | 'search'>): string {
  const query = new URLSearchParams(search).get('invite');
  if (query !== null) return /^[A-Za-z0-9_-]{8}$/.test(query) ? query : '';
  return /^\/join\/([A-Za-z0-9_-]{8})\/?$/.exec(pathname)?.[1] ?? '';
}
