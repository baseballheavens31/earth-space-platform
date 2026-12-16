import { useSyncExternalStore } from 'react';
import { current, getPref, subscribe, type Theme, type ThemePref } from '../lib/theme';

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, current, () => 'dark');
}

export function useThemePref(): ThemePref {
  return useSyncExternalStore(subscribe, getPref, () => 'system');
}
