/**
 * After a new version of the site is published, a tab opened earlier still asks for the old version's code
 * files, which no longer exist, so moving to another page fails. When that happens we reload the page once
 * (at the address the visitor was going to), which fetches the new version. A short-lived marker in
 * sessionStorage stops a reload loop if the files are missing for some other reason.
 */
const KEY = 'esi-stale-reload';

export function reloadForNewVersion(): boolean {
  let last = 0;
  try {
    last = Number(sessionStorage.getItem(KEY) ?? 0);
  } catch {
    /* storage unavailable: still allow one reload per page load below */
  }
  if (Date.now() - last < 30_000) return false;
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
  window.location.reload();
  return true;
}

/** True for the errors browsers give when a dynamically imported file cannot be fetched. */
export function isChunkLoadError(err: unknown): boolean {
  const m = String((err as { message?: unknown })?.message ?? err);
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to fetch|Unable to preload CSS/i.test(m);
}
