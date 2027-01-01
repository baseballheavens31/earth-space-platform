import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { slugOf } from '../lib/constellations';
import { dateCheck, midnightConstellation, SIGNS, sunCrossings, sunNow } from '../lib/sunZodiac';

const DAY = 86_400_000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const md = ([m, d]: [number, number]) => `${MONTHS[m - 1]!.slice(0, 3)} ${d}`;
const shortT = (d: Date, year: number) =>
  d.toLocaleString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() === year ? {} : { year: 'numeric' }), hour: 'numeric', minute: '2-digit' });
const dateLong = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const pad = (n: number) => String(n).padStart(2, '0');
const conLink = (name: string) => <Link to={`/constellations/${slugOf(name)}`}>{name}</Link>;

export default function ZodiacConstellationDatesPage() {
  usePageTitle('Zodiac constellation dates: which one is the Sun in today?');
  const nowMs = useNow(60_000);
  const dayKey = Math.floor(nowMs / DAY);
  const { now: cur, next } = useMemo(() => sunNow(new Date(dayKey * DAY + DAY / 2)), [dayKey]);
  const opp = useMemo(() => midnightConstellation(new Date(dayKey * DAY)), [dayKey]);
  const year = new Date(nowMs).getFullYear();
  const list = useMemo(() => sunCrossings(new Date(year, 0, 1), new Date(year + 1, 0, 1)), [year]);
  const dayIn = Math.max(1, Math.ceil((nowMs - cur.start.getTime()) / DAY));
  const daysLeft = Math.ceil((next.start.getTime() - nowMs) / DAY);
  const tzName = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';

  // Check a date: ?d=YYYY-MM-DD
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const dParam = sp.get('d') ?? '';
  const picked = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dParam);
    if (!m) return null;
    const [y, mo, d] = m.slice(1).map(Number) as [number, number, number];
    if (y < 1800 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return { y, mo, d, date: new Date(y, mo - 1, d, 12), check: dateCheck(y, mo, d) };
  }, [dParam]);
  const setDate = (v: string) => {
    const nx = new URLSearchParams(sp);
    if (v) nx.set('d', v);
    else nx.delete('d');
    setSp(nx, { replace: true });
  };
  const now = new Date(nowMs);
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  // Rows in the order the Sun meets them this year, starting with the first full stretch.
  const rows = list.filter((x) => x.start.getFullYear() === year || x.end.getFullYear() === year);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Constellations', to: '/constellations' }, { label: 'Zodiac constellation dates' }]}
        title="Which constellation is the Sun in today?"
        lede="The real dates the Sun passes in front of each of the 13 constellations along its path, by the official star-map boundaries, and how they compare with the 12 zodiac signs. This is astronomy, not astrology."
      />

      <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="now-heading" className="text-2xl">The Sun is in {cur.name} today.</h2>
        <p className="mt-2">
          It entered {cur.name} on {dateLong(cur.start)} and moves into {conLink(next.name)} on {dateLong(next.start)}
          {daysLeft > 0 ? `, in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}` : ''}. Today is day {dayIn} of {Math.round(cur.days)}.
        </p>
        <p className="mt-2">
          You cannot see {cur.name} now: it is up in daylight, behind the Sun. The constellation on the opposite side of the sky, highest around midnight tonight, is {conLink(opp.name)}.
        </p>
      </section>

      <section aria-labelledby="table-heading" className="mt-10">
        <h2 id="table-heading" className="text-2xl">Zodiac constellation dates {year}</h2>
        <p className="mt-2 max-w-prose">
          When the Sun enters and leaves each constellation this year, in your time zone{tzName ? ` (${tzName})` : ''}, beside the traditional dates of the sign with the same name. The dates change by a day at most from year to year.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full max-w-3xl text-left">
            <caption className="sr-only">The Sun's dates in each zodiac constellation in {year}, with the traditional sign dates</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Constellation
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Sun enters
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Sun leaves
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Days
                </th>
                <th scope="col" className="py-2 font-medium">
                  Sign dates (tradition)
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((r) => {
                const sign = SIGNS.find((s) => s.abbr === r.abbr);
                const isNow = r.start.getTime() <= nowMs && r.end.getTime() > nowMs;
                return (
                  <tr key={r.start.getTime()} className={`border-t border-border ${isNow ? 'bg-surface' : ''}`}>
                    <th scope="row" className="py-2 pr-4 font-normal">
                      {conLink(r.name)}
                      {isNow ? <span className="ml-2 text-sm text-muted">(now)</span> : null}
                    </th>
                    <td className="py-2 pr-4">{shortT(r.start, year)}</td>
                    <td className="py-2 pr-4">{shortT(r.end, year)}</td>
                    <td className="py-2 pr-4">{Math.round(r.days)}</td>
                    <td className="py-2">{sign ? `${sign.sign}: ${md(sign.from)} to ${md(sign.to)}` : 'No sign'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="check-heading" className="mt-10">
        <h2 id="check-heading" className="text-2xl">Which constellation was the Sun in on your birthday?</h2>
        <p className="mt-2 max-w-prose">Pick any date from 1800 to 2200.</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={dateId} className="flex flex-col text-sm">
            Date
            <input
              id={dateId}
              type="date"
              min="1800-01-01"
              max="2200-12-31"
              value={picked ? dParam : today}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base"
            />
          </label>
          {picked && (
            <button type="button" onClick={() => setDate('')} className="rounded-lg border border-border px-3 py-2">
              Clear
            </button>
          )}
        </div>
        <div aria-live="polite" className="mt-4 max-w-3xl">
          {picked && (
            <div className="border-l-4 border-trace bg-surface px-5 py-4">
              <p className="text-lg">
                On {dateLong(picked.date)} the Sun was in front of {conLink(picked.check.con.name)}.
              </p>
              <p className="mt-2">
                {picked.check.same
                  ? `That matches the sign traditionally given for ${MONTHS[picked.mo - 1]} ${picked.d}, ${picked.check.sign.sign}.`
                  : `The sign traditionally given for ${MONTHS[picked.mo - 1]} ${picked.d} is ${picked.check.sign.sign}; the sky has moved on since those dates were fixed.`}{' '}
                For the Moon, planets and stars that night, see <Link to={`/night-sky-on-my-birthday?d=${dParam}`}>the night sky on that date</Link>.
              </p>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="why-heading" className="mt-12 max-w-prose">
        <h2 id="why-heading" className="text-2xl">Why the Sun's constellation is not your sign</h2>
        <p className="mt-3">
          As Earth goes round the Sun, the Sun seems to move along a line through the stars called the ecliptic, about one degree a day. The zodiac signs split that line into 12 equal parts of 30 degrees, counted from the March
          equinox, with dates fixed about 2,000 years ago. The constellations are real patches of sky with unequal sizes: in 1930 the International Astronomical Union drew the borders of all 88, and the ecliptic crosses 13 of
          them.
        </p>
        <p className="mt-3">
          Two things pull the dates apart. First, Earth's axis wobbles like a spinning top, once every 26,000 years or so, which slides the equinox backwards along the ecliptic by about one degree every 72 years; since the signs
          were fixed, the sky has shifted by nearly 30 degrees, almost a month of the Sun's travel. Second, the constellations are uneven: the Sun spends about 45 days in Virgo but only a week in Scorpius, and then about 18 days in Ophiuchus, the Serpent Bearer,
          which has no sign.
        </p>
        <p className="mt-3">
          The best time to see each constellation is about six months after the Sun passes through it, when it is opposite the Sun and up all night. Find it on the <Link to="/sky-chart">star chart for your place</Link>, or see
          how far away the Sun is today on the <Link to="/earth-sun-distance">Earth–Sun distance</Link> page.
        </p>
        <p className="mt-3 text-sm text-muted">
          Dates are computed in your browser with the astronomy-engine library from the Sun's position and the IAU constellation boundaries, and agree with published tables to within a day. The sign dates are the ones most often
          printed; sources differ by a day.
        </p>
      </section>
    </div>
  );
}
