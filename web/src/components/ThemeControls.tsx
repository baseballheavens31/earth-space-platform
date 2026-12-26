import { Moon, Sun } from 'lucide-react';
import { useTheme, useThemePref } from '../hooks/useTheme';
import { setPref, type ThemePref } from '../lib/theme';
import { useI18n } from '../i18n/useLocale';

/** Header button: flips between light and dark (an explicit choice that overrides the device). */
export function ThemeToggle() {
  const theme = useTheme();
  const { common } = useI18n();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={() => setPref(next)}
      aria-label={common.chrome.useTheme(next === 'dark')}
      title={common.chrome.useTheme(next === 'dark')}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-text"
    >
      {theme === 'dark' ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}

const OPTIONS: { value: ThemePref; label: 'matchDevice' | 'light' | 'dark' }[] = [
  { value: 'system', label: 'matchDevice' },
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
];

/** Footer control: the full choice, including going back to following the device. */
export function ThemeChoice() {
  const pref = useThemePref();
  const { common } = useI18n();
  return (
    <fieldset className="mt-4">
      <legend className="font-semibold text-text">{common.chrome.appearance}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {OPTIONS.map((o) => (
          <label key={o.value} className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="theme"
              value={o.value}
              checked={pref === o.value}
              onChange={() => setPref(o.value)}
              className="accent-[var(--color-accent)]"
            />
            {common.chrome[o.label]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
