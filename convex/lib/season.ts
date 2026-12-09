/**
 * Which year's Wrapped is out. Like Spotify's, it drops in December and stays
 * up until the next one, so January to November still show last year.
 */
export function wrappedYear(now: number = Date.now()): number {
  const d = new Date(now);
  return d.getUTCMonth() === 11 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
}
