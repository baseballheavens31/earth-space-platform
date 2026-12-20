import { Link } from 'react-router-dom';
import { ES_PAIRS } from '../../lib/es';

/** Language switch and a plain note that only some pages are translated so far. */
export function EsNote({ path }: { path: string }) {
  const en = ES_PAIRS[path];
  return (
    <p className="mt-12 max-w-prose border-t border-border pt-4 text-sm text-muted">
      Estas páginas están en español; el menú y el resto del sitio, por ahora, solo en inglés.{' '}
      <Link to="/es" className="underline underline-offset-4">
        Todas las páginas en español
      </Link>
      {en && (
        <>
          {' · '}
          <Link to={en} hrefLang="en" lang="en" className="underline underline-offset-4">
            English version
          </Link>
        </>
      )}
    </p>
  );
}
