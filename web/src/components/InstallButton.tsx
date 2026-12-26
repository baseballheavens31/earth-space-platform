import { useI18n } from '../i18n/useLocale';
import { useEffect, useState } from 'react';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** "Install the app" — shown only when the browser says the site can be installed (Chrome, Edge, Android). */
export function InstallButton() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const { common } = useI18n();
  useEffect(() => {
    // The browser announces installability once, often before this component mounts: main.tsx keeps it.
    const early = (window as Window & { __installEvent?: Event }).__installEvent;
    if (early) setEvt(early as InstallEvent);
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
    };
    window.addEventListener('beforeinstallprompt', on);
    window.addEventListener('appinstalled', () => setEvt(null));
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);
  if (!evt) return null;
  return (
    <button
      type="button"
      onClick={async () => {
        await evt.prompt();
        await evt.userChoice.catch(() => null);
        setEvt(null);
      }}
      className="rounded-full border border-border px-3 py-1 text-sm"
    >
      {common.chrome.install}
    </button>
  );
}
