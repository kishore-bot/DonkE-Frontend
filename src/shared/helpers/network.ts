type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * True when the player asked to save data or the link is slow (2G/3G), so
 * optional downloads such as the 3D backdrop and prefetches are skipped.
 */
export function lightNetwork(): boolean {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return Boolean(connection?.saveData) || /(^|-)(2g|3g)$/.test(connection?.effectiveType ?? '');
}
