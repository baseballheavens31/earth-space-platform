import { useEffect } from 'react';

const SUFFIX = 'Earth & Space Intelligence (working title)';

export function usePageTitle(title: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} | ${SUFFIX}` : SUFFIX;
  }, [title]);
}
