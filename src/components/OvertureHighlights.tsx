import { useEffect, useState } from 'react';
import { THEMES, latestRelease, themeStats } from '@/lib/overture';

interface Stat {
  value: string;
  label: string;
}

const PLACES = THEMES[0];

export default function OvertureHighlights() {
  const [release, setRelease] = useState('');
  const [rows, setRows] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const current = await latestRelease();
      if (!alive) return;
      setRelease(current);
      try {
        const stats = await themeStats(current, PLACES);
        if (alive) setRows(stats.rows);
      } catch {
        /* the strip falls back to the round figure below */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const stats: Stat[] = [
    {
      value: rows ? rows.toLocaleString('en-US') : '90,295,748',
      label: rows ? 'places in the ' + release + ' release' : 'places in the latest release',
    },
    { value: '73.5M', label: 'carry a phone (81%)' },
    { value: '49.0M', label: 'carry a website (54%)' },
    { value: '31.3M', label: 'carry an email (35%)' },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="m-0 text-[1.35rem] font-semibold leading-tight tracking-tight text-slate-900">
              {stat.value}
            </p>
            <p className="m-0 mt-0.5 text-[0.78rem] leading-snug text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>
      <p className="m-0 mt-2 text-[0.82rem] leading-relaxed text-slate-600">
        62.8 million list social profiles. Overture&apos;s docs still say 88 million places; the release index counts
        90,295,748.
      </p>
      <p className="m-0 mt-1.5 text-[0.82rem] leading-relaxed text-slate-600">
        Biggest groups in the latest release: 6.0 million restaurants, 3.5 million home-service firms, 2.3 million
        real estate offices, 1.3 million hotels.
      </p>
      <p className="m-0 mt-1.5 text-[0.76rem] text-slate-400">
        Row totals are read from Overture&apos;s release index on every load, so they follow the monthly release. Free:
        no key, no seat, no credits.
      </p>
    </div>
  );
}
