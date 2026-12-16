/**
 * Colour theme. Preference is 'system' (follow the device), 'light' or 'dark'; it is kept in
 * localStorage when available. index.html applies it before first paint to avoid a flash.
 */
export type ThemePref = 'system' | 'light' | 'dark';
export type Theme = 'light' | 'dark';

const KEY = 'esi.theme';
const EVENT = 'esi-theme-change';

export function getPref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

function systemTheme(): Theme {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function resolve(pref: ThemePref): Theme {
  return pref === 'system' ? systemTheme() : pref;
}

export function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f3f6f8' : '#0a1020');
}

export function setPref(pref: ThemePref) {
  try {
    if (pref === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, pref);
  } catch {
    /* storage unavailable: the choice lasts for this page view */
  }
  apply(resolve(pref));
  window.dispatchEvent(new Event(EVENT));
}

export function subscribe(cb: () => void): () => void {
  const mq = window.matchMedia?.('(prefers-color-scheme: light)');
  const onSystem = () => {
    if (getPref() === 'system') apply(resolve('system'));
    cb();
  };
  mq?.addEventListener('change', onSystem);
  window.addEventListener(EVENT, cb);
  return () => {
    mq?.removeEventListener('change', onSystem);
    window.removeEventListener(EVENT, cb);
  };
}

/** Snapshot read by React: the theme currently on <html>. */
export function current(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}
