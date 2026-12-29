import type { Finding } from './siteReport';

const markers: [string, RegExp][] = [
  ['WordPress', /wp-(content|includes)\//i],
  ['WooCommerce', /woocommerce|wc-cart-fragments/i],
  ['Shopify', /cdn\.shopify\.com|Shopify\.theme|\/cdn\/shop\//i],
  ['Wix', /wixstatic\.com|wixsite\.com/i],
  ['Squarespace', /squarespace-cdn\.com|static\.squarespace\.com/i],
  ['Webflow', /data-wf-site|webflow\.js/i],
  ['Shift4Shop / 3dcart', /3dcart|shift4shop|assets\/templates\/common-core\/.{1,100}vcart=/i],
  ['Bootstrap', /bootstrap(\.min)?\.(js|css)/i],
  ['Google Tag Manager', /googletagmanager\.com\/gtm\.js|\bGTM-[A-Z0-9]{5,}/],
  ['Google Analytics', /google-analytics\.com\/analytics|\bG-[A-Z0-9]{8,12}\b/],
  ['Google Ads', /\bAW-\d{6,}|googleadservices\.com/],
  ['Meta Pixel', /fbevents\.js|fbq\(['"]init/],
  ['Microsoft Clarity', /clarity\.ms\/tag/],
  ['HubSpot', /hs-scripts\.com|hsforms\.net/],
  ['Calendly', /calendly\.com/],
  ['Klaviyo', /klaviyo\.com/],
  ['Hotjar', /static\.hotjar\.com/],
];
const clean = (x: unknown, limit = 160) =>
  typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, limit) : '';

function businesses(root: DocumentFragment) {
  const result: Record<string, unknown>[] = [];
  function visit(value: unknown, depth = 0) {
    if (!value || typeof value !== 'object' || depth > 6) return;
    if (Array.isArray(value)) {
      value.forEach((item) => visit(item, depth + 1));
      return;
    }
    const row = value as Record<string, unknown>;
    if (
      /(Organization|Business|Store|Contractor|AutoRepair|AutoGlassShop|AutomotiveBusiness|Dentist|Restaurant|Corporation|Agency|Plumber|Electrician)$/i.test(
        String(row['@type']),
      )
    )
      result.push(row);
    visit(row['@graph'], depth + 1);
    visit(row.publisher, depth + 1);
  }
  for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      visit(JSON.parse(script.textContent || ''));
    } catch {
      /* Skip malformed blocks independently. */
    }
  }
  return result;
}

export function marketing(root: DocumentFragment, source: string) {
  const text = (selector: string) => clean(root.querySelector(selector)?.textContent);
  const meta = (selector: string) => clean(root.querySelector(selector)?.getAttribute('content'), 250);
  const firms = businesses(root);
  const firm = firms.find((x) => x.address) ?? firms[0];
  const address = firm?.address as Record<string, unknown> | undefined;
  const location = [clean(address?.addressLocality), clean(address?.addressRegion)]
    .filter(Boolean)
    .join(', ');
  const name = clean(firm?.name) || meta('meta[property="og:site_name"]');
  const title = text('title');
  const heading = text('h1');
  const description = meta('meta[name="description" i]') || meta('meta[property="og:description"]');
  const topics = [
    ...new Set(
      Array.from(root.querySelectorAll('h2,h3'), (el) => clean(el.textContent, 65)).filter(
        (x) =>
          x.length > 3 &&
          !/cookie|newsletter|privacy|sign in|^menu links$|^categories$|^navigation$/i.test(x),
      ),
    ),
  ].slice(0, 5);
  const intro = Array.from(root.querySelectorAll('main p,article p,p'), (el) =>
    clean(el.textContent, 220),
  ).find((x) => x.length > 50 && !/cookie|privacy policy/i.test(x));
  const offer = [...new Set([title, heading, description || intro, ...topics].filter(Boolean))].join(' · ');
  if (
    !offer ||
    /just a moment|checking your browser|access denied|attention required|verify you are human|^403 forbidden|^404 not found/i.test(
      title + ' ' + heading,
    )
  )
    throw Error('No readable offer. Try uploading the saved homepage.');
  const markup = Array.from(
    root.querySelectorAll('script,link,iframe,html,[data-wf-site]'),
    (el) => el.outerHTML,
  ).join(' ');
  const stack = markers.filter(([, pattern]) => pattern.test(markup)).map(([label]) => label);
  const buttons = Array.from(root.querySelectorAll('a,button,input[type="submit"]'), (el) =>
    clean(el.textContent || el.getAttribute('aria-label') || el.getAttribute('value'), 60),
  );
  const actions = [
    ...new Set(
      buttons.filter((x) =>
        /\b(book|quote|estimate|contact|call|schedule|buy|shop|cart|order|request|demo|trial|appointment|consultation|enquire|reserve)\b/i.test(
          x,
        ),
      ),
    ),
  ].slice(0, 6);
  const calls = root.querySelectorAll('a[href^="tel:" i]').length;
  const forms = root.querySelectorAll('form').length;
  const shop =
    buttons.some((x) => /add to (cart|bag)|checkout|shopping cart|view cart/i.test(x)) ||
    !!root.querySelector('[itemtype$="/Product"],a[href*="/cart"]');
  const automotive =
    /moonroof|auto glass|windshield/i.test(offer) ||
    (/sunroof/i.test(offer) && !/pergola|patio|conservatory|skylight|terrace/i.test(offer));
  const focus = heading || title || topics[0] || description || intro || '';
  const campaign =
    [heading, description, ...topics, title, intro].find(
      (x) => x && /sunroof|moonroof|auto glass|windshield/i.test(x),
    ) || focus;
  const booking = actions.some((x) => /book|schedule|appointment|reserve/i.test(x));
  const quote = actions.some((x) => /estimate|quote/i.test(x));
  const findings: Finding[] = [];
  function add(label: string, evidence: string, action: string, review = false) {
    findings.push({
      area: 'Marketing',
      name: label,
      evidence,
      action,
      source,
      owner: 'Marketing',
      status: review ? 'Review' : 'Observed',
    });
  }
  add(
    'Homepage offer',
    [name, location, offer].filter(Boolean).join(' · '),
    'Compare the first heading with the search terms that actually bring qualified buyers.',
  );
  add(
    'Path to purchase',
    [
      ...actions,
      calls + (calls === 1 ? ' phone link' : ' phone links'),
      forms + (forms === 1 ? ' form' : ' forms'),
    ].join(' · '),
    automotive
      ? shop
        ? 'Test a vehicle selector before the parts list. Show compatible years, makes and models on each kit page. Track purchases and fit-related returns.'
        : 'Test a mobile quote form asking for vehicle year, make, model and a photo of the damage. Track booked jobs per inquiry.'
      : shop
        ? 'Compare product views, cart additions and paid orders by traffic source. Check shipping costs at the largest drop-off.'
        : 'Test one prominent booking or inquiry button beside “' +
          focus.slice(0, 70) +
          '”. Measure qualified inquiries per 100 visits.',
    !calls && !actions.length && !forms,
  );
  add(
    'Technology in page code',
    stack.join(' · ') || 'No supported technology markers found in the returned HTML.',
    shop
      ? 'Verify that one test order records the correct value and currency once.'
      : 'Test a phone tap and a completed inquiry separately. Match each conversion to a lead in the sales log.',
  );
  add(
    'Campaign test',
    campaign,
    automotive
      ? shop
        ? 'Separate DIY parts searches from installation searches. Send model-specific queries to compatible kits and compare cost per paid order.'
        : 'Separate leak repair and replacement searches where offered. Send each to a matching service page and compare cost per booked job.'
      : booking && !shop
        ? 'Send appointment searches directly to the booking calendar. Compare cost per attended appointment with traffic sent to the homepage.'
        : quote && !shop
          ? 'Send estimate searches to a short quote form. Track cost per accepted estimate and time to first reply by campaign.'
          : 'Test a search ad using the homepage offer against one naming the customer problem. Compare cost per ' +
            (shop ? 'paid order.' : 'qualified inquiry.'),
  );
  const rating = firm?.aggregateRating as Record<string, unknown> | undefined;
  const value = Number(rating?.ratingValue);
  const count = Number(rating?.ratingCount ?? rating?.reviewCount);
  const scale = Number(rating?.bestRating ?? 5);
  if (Number.isFinite(scale) && value > 0 && value <= scale && Number.isSafeInteger(count) && count > 0)
    add(
      'Company-published rating',
      [clean(firm?.name), value + ' / ' + scale, count + ' ratings', 'Homepage structured data, unverified']
        .filter(Boolean)
        .join(' · '),
      'Compare with the correct Google listing before quoting this rating.',
    );
  const widgets = [
    /google-reviews|google_reviews|googlereviews|google-business-reviews/i.test(markup) &&
      'Google review widget',
    /trustpilot\.com/i.test(markup) && 'Trustpilot',
    /judgeme|judge\.me/i.test(markup) && 'Judge.me',
    /yotpo\.com/i.test(markup) && 'Yotpo',
  ].filter(Boolean);
  if (widgets.length)
    add(
      'Review integrations',
      widgets.join(' · '),
      'Check whether recent, relevant feedback appears beside the buying decision. A widget alone does not establish a rating.',
    );
  const links = Array.from(root.querySelectorAll('a[href]')).flatMap((a) => {
    try {
      const url = new URL(a.getAttribute('href') || '');
      return url.protocol === 'https:' &&
        /(^|\.)(trustpilot\.com|yelp\.com|g\.page|maps\.app\.goo\.gl|maps\.google\.com|google\.com\/maps)(\/|$)/i.test(
          url.hostname + url.pathname,
        )
        ? [url.hostname]
        : [];
    } catch {
      return [];
    }
  });
  if (links.length)
    add(
      'Review and map links',
      [...new Set(links)].join(' · '),
      'Check the destination, opening hours and recent customer feedback for each location.',
    );
  return {
    findings,
    query: [name || title.split(/ [|–-] /)[0], location].filter(Boolean).join(' ').slice(0, 120),
    shop,
  };
}
