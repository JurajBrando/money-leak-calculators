import { reviewBatch, website } from './siteReport';

interface Place {
  displayName?: string;
  websiteURI?: string;
  rating?: number;
  userRatingCount?: number;
  formattedAddress?: string;
  attributions?: { provider: string; providerURI?: string }[];
}
interface Maps {
  importLibrary(name: 'places'): Promise<{
    Place: {
      searchByText(options: {
        textQuery: string;
        fields: string[];
        maxResultCount: number;
      }): Promise<{ places: Place[] }>;
    };
  }>;
}
let loader: Promise<Maps> | undefined;
function loadMaps(): Promise<Maps> {
  const key = import.meta.env.VITE_MAPS_BROWSER_KEY;
  if (!key)
    throw Error(
      'Automatic ratings are not configured. Enter the Google Maps figures or import a Business Profile export.',
    );
  if (!loader)
    loader = new Promise<Maps>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://maps.googleapis.com/maps/api/js?v=weekly&key=' + encodeURIComponent(key);
      script.referrerPolicy = 'origin';
      script.onload = () => {
        const maps = (window as Window & { google?: { maps?: Maps } }).google?.maps;
        if (maps) resolve(maps);
        else reject(Error('Google Maps did not load.'));
      };
      script.onerror = () => {
        loader = undefined;
        reject(Error('Google Maps unavailable.'));
      };
      document.head.appendChild(script);
    });
  return loader;
}
export async function places(
  host: string,
  signal: AbortSignal,
  query?: string,
): Promise<ReturnType<typeof reviewBatch>> {
  signal.throwIfAborted();
  const maps = await loadMaps();
  const { Place } = await maps.importLibrary('places');
  signal.throwIfAborted();
  const { places: candidates } = await Place.searchByText({
    textQuery: query || host,
    fields: ['displayName', 'websiteURI', 'formattedAddress', 'rating', 'userRatingCount', 'attributions'],
    maxResultCount: 5,
  });
  const matches = candidates.filter((p) => {
    try {
      return p.websiteURI && website(p.websiteURI).host.replace(/^www\./, '') === host.replace(/^www\./, '');
    } catch {
      return false;
    }
  });
  if (!matches.length && query && query !== host) return places(host, signal);
  const p = matches[0];
  if (matches.length !== 1 || p.userRatingCount == null)
    throw Error(
      'No unique location with a matching website and rating count. Supply the correct location manually.',
    );
  const batch = reviewBatch(p.userRatingCount, p.rating ?? null, 'Google Maps');
  batch.note = [p.displayName, p.formattedAddress, ...(p.attributions ?? []).map((a) => a.provider)]
    .filter(Boolean)
    .join(' · ');
  return batch;
}
