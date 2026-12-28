import rows from '@/lib/freeOptions.json';

const groups = [
  ['plan', 'Free plans'],
  ['trial', 'Free trials'],
  ['credits', 'Free credits, previews and downloads'],
  ['none', 'No free plan or trial'],
];

export default function FreeOptions() {
  return (
    <>
      <p>
        What each provider lets you try for free, and the main limit or cost behind it. These are referral
        links, so Efficient Ads may earn a commission at no extra cost to you.{' '}
        <a className="underline" href="/#affiliate-disclosure">
          Read the disclosure
        </a>
        . Listed on 28 December 2026. Check the provider’s current terms before signing up.
      </p>
      {groups.map(([kind, title]) => (
        <section className="decision" key={kind}>
          <h2>{title}</h2>
          <div className="facts">
            {rows
              .filter((row) => row.kind === kind)
              .map((row) => (
                <div key={row.id}>
                  <h3 className="font-semibold">{row.name}</h3>
                  <p>{row.what}.</p>
                  {row.free && (
                    <p className="mt-2">
                      <strong>{row.free}.</strong>
                    </p>
                  )}
                  <p className="mb-2 mt-2">{row.terms}</p>
                  <a href={row.url} target="_blank" rel="sponsored noopener noreferrer">
                    Visit {row.name} →
                  </a>
                </div>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
