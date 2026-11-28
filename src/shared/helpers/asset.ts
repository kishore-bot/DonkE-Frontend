/** A file from `public/`, resolved under the path the site is served from. */
export const asset = (path: string, base: string = import.meta.env.BASE_URL ?? '/') =>
  base + path.replace(/^\//, '');
