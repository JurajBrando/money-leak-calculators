import { marketing } from './marketing';
import { parse } from 'tldts';
import { readLandingPageReport } from './landingPageReport';

type Row = Record<string, unknown>;
const obj = (x: unknown): Row => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Row) : {});
const arr = (x: unknown) => (Array.isArray(x) ? x.map(obj) : []);
const str = (x: unknown) => (typeof x === 'string' ? x.trim() : '');
const finite = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

export function website(input: string) {
  const clean = input.trim();
  const url = new URL(/^[a-z]+:\/\//i.test(clean) ? clean : 'https://' + clean);
  const domain = parse(url.hostname, { allowPrivateDomains: true });
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port ||
    (!domain.isIcann && !domain.isPrivate) ||
    domain.isIp ||
    !domain.domain ||
    !domain.domainWithoutSuffix ||
    url.hostname.endsWith('.')
  )
    throw Error('Enter a public website.');
  return {
    host: url.hostname,
    domain: domain.domain,
    brand: domain.domainWithoutSuffix,
    url: url.origin + '/',
  };
}
function hostKey(raw: string) {
  try {
    return website(raw).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}
type Target = ReturnType<typeof website>;
export type Status = 'Fix' | 'Review' | 'Observed' | 'Missing';
export interface Finding {
  area: string;
  name: string;
  status: Status;
  evidence: string;
  action: string;
  source: string;
  owner: string;
}
export type Batch = {
  query?: string;
  reviewCount?: number;
  replySample?: { total: number; replied: number };
  source: string;
  findings: Finding[];
  note: string;
};
const finding = (
  area: string,
  name: string,
  status: Status,
  evidence: string,
  action: string,
  source: string,
  owner: string,
): Finding => ({ area, name, status, evidence, action, source, owner });
const auditChecks = [
  [
    'SEO',
    'is-crawlable',
    'Indexing permission',
    'Confirm the intended landing page can appear in search. Inspect it in Search Console.',
  ],
  [
    'SEO',
    'document-title',
    'Page title',
    'Write a distinct title naming the service and buyer. Check search click-through after publication.',
  ],
  [
    'SEO',
    'meta-description',
    'Search snippet',
    'Explain the offer and the next step in the description. Review the actual search snippet.',
  ],
  [
    'SEO',
    'canonical',
    'Canonical URL',
    'Select one preferred URL for duplicate content and link to it consistently.',
  ],
  [
    'SEO',
    'robots-txt',
    'Robots file',
    'Validate crawler rules and confirm important product pages are discoverable.',
  ],
  [
    'SEO',
    'crawlable-anchors',
    'Internal navigation',
    'Provide standard links to primary service and pricing pages.',
  ],
  ['SEO', 'link-text', 'Link descriptions', 'Replace vague link labels with the destination or task.'],
  [
    'SEO',
    'hreflang',
    'International targeting',
    'Verify language and region links across every translated version.',
  ],
  [
    'Customer trust',
    'is-on-https',
    'Secure page delivery',
    'Ask the website owner to ensure pages and embedded resources use HTTPS. Recheck the checkout and contact journey.',
  ],
  [
    'Customer trust',
    'redirects-http',
    'HTTPS redirection',
    'Confirm visitors using the old HTTP address arrive at the secure site.',
  ],
  [
    'Conversion',
    'label',
    'Form field labels',
    'Label every inquiry field and test completion with a keyboard.',
  ],
  [
    'Conversion',
    'button-name',
    'Action buttons',
    'Give every action an accessible name that explains the next step.',
  ],
  [
    'Conversion',
    'target-size',
    'Mobile tap targets',
    'Increase spacing around phone, quote and booking buttons on small screens.',
  ],
  [
    'Accessibility',
    'color-contrast',
    'Text readability',
    'Increase contrast on the affected text and recheck promotional banners.',
  ],
  [
    'Accessibility',
    'image-alt',
    'Image alternatives',
    'Describe informative product images and mark decorative images appropriately.',
  ],
  [
    'Accessibility',
    'heading-order',
    'Heading structure',
    'Organise service details under a logical heading hierarchy.',
  ],
  ['Accessibility', 'html-has-lang', 'Page language', 'Set the page language for assistive reading tools.'],
  [
    'Performance',
    'uses-text-compression',
    'Document size',
    'Reduce transfer size and remeasure loading on a mobile connection.',
  ],
  [
    'Performance',
    'unused-javascript',
    'Unused scripts',
    'Defer nonessential marketing scripts and measure the effect on booking speed.',
  ],
  [
    'Performance',
    'image-delivery-insight',
    'Image delivery',
    'Resize large images to their displayed dimensions and compress them.',
  ],
] as const;

export function lighthouse(raw: unknown, target: Target, source: string): Batch {
  const wrapper = obj(raw),
    report = obj(wrapper.lighthouseResult ?? wrapper.lhr ?? raw);
  const result = readLandingPageReport(raw);
  if (!hostKey(result.url) || hostKey(result.url) !== hostKey(target.host))
    throw Error('The audited website does not match the entered host.');
  const audits = obj(report.audits),
    categories = obj(report.categories);
  const findings: Finding[] = [];
  const add = (area: string, name: string, status: Status, evidence: string, action: string) =>
    findings.push(
      finding(area, name, status, evidence, action, source, area === 'SEO' ? 'Search lead' : 'Web team'),
    );
  for (const [key, name] of [
    ['performance', 'Performance'],
    ['seo', 'SEO'],
    ['accessibility', 'Accessibility'],
    ['best-practices', 'Best practices'],
  ]) {
    const n = finite(obj(categories[key]).score);
    if (n !== null && n >= 0 && n <= 1)
      add(
        'Page scores',
        name,
        n < 0.9 ? 'Review' : 'Observed',
        Math.round(n * 100) + '/100',
        'Use individual audit findings to decide what to change. Repeat with the same device settings.',
      );
  }
  for (const [area, id, name, action] of auditChecks) {
    const audit = obj(audits[id]),
      n = finite(audit.score);
    if (
      n === null ||
      ['notApplicable', 'manual', 'error', 'informative'].includes(str(audit.scoreDisplayMode))
    )
      continue;
    const items = arr(obj(audit.details).items).length;
    add(
      area,
      name,
      n < 0.9 ? 'Fix' : 'Observed',
      (n < 0.9 ? 'Flagged' : 'Passed') +
        ' · ' +
        id +
        (items ? ' · ' + items + ' reported items' : '') +
        ' ' +
        str(audit.displayValue).slice(0, 110),
      action,
    );
  }
  for (const [id, title, limit, unit, action] of [
    [
      'largest-contentful-paint',
      'Largest contentful paint',
      2500,
      'ms',
      'Prioritise the first visible product image and reduce render delays.',
    ],
    [
      'cumulative-layout-shift',
      'Layout shift',
      0.1,
      '',
      'Reserve space for banners, images and embedded forms.',
    ],
    [
      'total-blocking-time',
      'Main thread blocking',
      200,
      'ms',
      'Split long tasks and load optional widgets after the main content.',
    ],
  ] as const) {
    const n = finite(obj(audits[id]).numericValue);
    if (n !== null)
      add(
        'Performance',
        title,
        n > limit ? 'Review' : 'Observed',
        +n.toFixed(3) + ' ' + unit + ' · lab target ≤ ' + limit + ' ' + unit,
        action,
      );
  }
  for (const fix of result.fixes.filter((f) => !auditChecks.some((c) => c[1] === f.id)).slice(0, 6))
    add(fix.area, fix.title.slice(0, 110), 'Review', fix.evidence.slice(0, 160), fix.action.slice(0, 250));
  const providers: Record<string, string> = {
    'googletagmanager.com': 'Google tag delivery',
    'google-analytics.com': 'Google Analytics',
    'js.hsforms.net': 'HubSpot Forms',
    'js.hs-scripts.com': 'HubSpot',
    'hyros.com':'HYROS','triplewhale.com':'Triple Whale','northbeam.io':'Northbeam','wickedreports.com':'Wicked Reports',
    'getjobber.com':'Jobber','housecallpro.com':'Housecall Pro','servicetitan.com':'ServiceTitan',
    'cdn.shopify.com': 'Shopify',
    'static.klaviyo.com': 'Klaviyo',
    'js.stripe.com': 'Stripe',
    'assets.calendly.com': 'Calendly',
    'widget.intercom.io': 'Intercom',
    'static.hotjar.com': 'Hotjar',
    'clarity.ms': 'Microsoft Clarity',
    'static.wixstatic.com': 'Wix',
    'cdn.prod.website-files.com': 'Webflow',
  };
  const assets = arr(obj(obj(audits['network-requests']).details).items);
  const known = new Set<string>();
  for (const item of assets) {
    try {
      const domain = new URL(str(item.url)).hostname;
      for (const [suffix, tool] of Object.entries(providers))
        if (domain === suffix || domain.endsWith('.' + suffix)) known.add(tool);
    } catch {
      continue;
    }
  }
  if (known.size)
    add(
      'Technology',
      'Business services seen during page load',
      'Observed',
      [...known].join(', '),
      'These are service hints. Verify the integration is active and records the intended customer event.',
    );
  const packs = arr(report.stackPacks)
    .map((x) => str(x.title))
    .filter(Boolean);
  if (packs.length)
    add(
      'Technology',
      'Lighthouse platform hints',
      'Observed',
      packs.slice(0, 8).join(', '),
      'Compare the detected platform with the software inventory before commissioning integration work.',
    );
  if (!findings.length) throw Error('No usable audits returned.');
  const page = new URL(result.url);
  return {
    source,
    findings,
    note: [result.device, result.date, page.origin, 'Single page lab test'].filter(Boolean).join(' · '),
  };
}

export function reviewBatch(
  count: number,
  average: number | null,
  source: string,
  extra?: { sample: number; low: number; open: number },
): Batch {
  if (
    !Number.isSafeInteger(count) ||
    count < 0 ||
    (count > 0 && (average === null || !Number.isFinite(average) || average < 1 || average > 5))
  )
    throw Error('Check the review count and rating.');
  const findings = [
    finding(
      'Google reviews',
      'Rating and volume',
      !count || Number(average) < 4 ? 'Review' : 'Observed',
      count ? average?.toFixed(2) + ' / 5 · ' + count + ' ratings' : '0 ratings reported',
      'Check the correct location. Group recurring complaints by service and invite all customers to leave honest feedback.',
      source,
      'Customer success',
    ),
  ];
  if (extra)
    findings.push(
      finding(
        'Google reviews',
        'Low ratings in the supplied sample',
        extra.open ? 'Review' : 'Observed',
        extra.low + ' of ' + extra.sample + ' rated 1–3 stars · ' + extra.open + ' without a recorded reply',
        'Check that replies are current. Assign an owner to respond privately to individual service issues and track recurrence.',
        source,
        'Customer success',
      ),
    );
  return {
    source,
    findings,
    reviewCount: count,
    note: 'Confirm the business and location before relying on these figures.',
  };
}
export function importedReviews(data: unknown) {
  const body = obj(data);
  const entries = arr(body.reviews ?? data);
  const stars = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
  const scores = entries.map((r) => stars.indexOf(str(r.starRating)));
  if (!entries.length || scores.some((s) => s < 1))
    throw Error('Use a Business Profile reviews JSON export with starRating values.');
  const low = entries.filter((_, i) => scores[i] <= 3);
  const aggregate = finite(body.averageRating) !== null && finite(body.totalReviewCount) !== null;
  const batch = reviewBatch(
    aggregate ? Number(body.totalReviewCount) : entries.length,
    aggregate ? Number(body.averageRating) : scores.reduce((a, b) => a + b, 0) / entries.length,
    aggregate ? 'Business Profile export' : 'Uploaded review sample',
    {
      sample: entries.length,
      low: low.length,
      open: low.filter((r) => !str(obj(r.reviewReply).comment)).length,
    },
  );
  return {
    ...batch,
    reviewCount: aggregate ? batch.reviewCount : undefined,
    replySample: {
      total: entries.length,
      replied: entries.filter((r) => str(obj(r.reviewReply).comment)).length,
    },
  };
}

async function json(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok)
    throw Error(
      response.status === 429
        ? 'Provider quota reached. Try later or import a report.'
        : 'Provider returned HTTP ' + response.status + '.',
    );
  return obj(await response.json());
}
export async function pageSpeed(t: Target, device: string, signal: AbortSignal) {
  const p = new URLSearchParams({ url: t.url, strategy: device });
  for (const category of ['performance', 'accessibility', 'seo', 'best-practices'])
    p.append('category', category);
  if (import.meta.env.VITE_PAGESPEED_BROWSER_KEY) p.set('key', import.meta.env.VITE_PAGESPEED_BROWSER_KEY);
  const response = await fetch('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?' + p, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'origin',
  });
  if (!response.ok)
    throw Error('PageSpeed HTTP ' + response.status + '. Import a Lighthouse JSON report or try later.');
  return lighthouse(await response.json(), t, 'PageSpeed · ' + device);
}

export async function emailTrust(
  t: Target,
  kind: 'SPF' | 'DMARC' | 'MX',
  signal: AbortSignal,
): Promise<Batch> {
  const source = 'Google Public DNS · ' + kind;
  const name = (kind === 'DMARC' ? '_dmarc.' : '') + t.domain;
  const data = await json(
    'https://dns.google/resolve?name=' + encodeURIComponent(name) + '&type=' + (kind === 'MX' ? 'MX' : 'TXT'),
    signal,
  );
  if (![0, 3].includes(Number(data.Status)) || data.TC === true) throw Error('No conclusive DNS answer.');
  const records = arr(data.Answer)
    .filter((a) => a.type === (kind === 'MX' ? 15 : 16))
    .map((a) => str(a.data).replace(/"/g, '').trim());
  const found = records.some((r) =>
    kind === 'MX' ? /^\d+\s+[^.\s]/.test(r) : kind === 'SPF' ? /^v=spf1\b/i.test(r) : /^v=DMARC1\b/i.test(r),
  );
  const action =
    kind === 'MX'
      ? 'Confirm customer replies reach a monitored inbox. A separate email domain may be intentional.'
      : 'Ask the email owner to verify authentication for the actual sending domain and review delivery complaints.';
  return {
    source,
    note: t.domain + ' · Presence only',
    findings: [
      finding(
        'Email trust',
        kind + ' publication',
        found ? 'Observed' : 'Review',
        found ? 'Record observed on the base domain' : 'No matching record returned for the base domain',
        action,
        source,
        'Email administrator',
      ),
    ],
  };
}

export async function technology(t: Target, signal: AbortSignal): Promise<Batch> {
  const source = 'Money-Leaks · Hugging Face';
  const params = new URLSearchParams({
    dataset: 'Jurajbrando/Money-Leaks',
    config: 'default',
    split: 'train',
    query: hostKey(t.host),
    length: '100',
  });
  const data = await json('https://datasets-server.huggingface.co/search?' + params, signal);
  const match = arr(data.rows)
    .map((x) => obj(x.row))
    .find((r) => hostKey(str(r.host)) === hostKey(t.host));
  if (!match) throw Error('No exact host in the first 100 indexed matches.');
  const stack = str(match.technologies);
  const findings: Finding[] = [];
  const groups: Record<string, string[]> = {
    'Website and commerce': [
      'WordPress',
      'Webflow',
      'Wix',
      'Squarespace',
      'Shopify',
      'WooCommerce',
      'Magento',
      'BigCommerce',
      'Drupal',
      'PrestaShop',
    ],
    Measurement: [
      'HYROS','HYROS AIR','Triple Whale','Northbeam','Wicked Reports','AI Chat','Visitor ID',
      'Google Analytics',
      'Google Tag Manager',
      'Meta Pixel',
      'Facebook Pixel',
      'Hotjar',
      'Microsoft Clarity',
      'Plausible',
      'Matomo',
    ],
    'CRM and email': [
      'HubSpot',
      'Mailchimp',
      'Klaviyo',
      'Salesforce',
      'ActiveCampaign',
      'Pipedrive',
      'Brevo',
      'HighLevel','Jobber','Housecall Pro','ServiceTitan','QuoteIQ',
    ],
    'Booking and support': ['Calendly', 'Intercom', 'Zendesk', 'Tawk.to', 'LiveChat', 'Crisp', 'Drift'],
    Payments: ['Stripe', 'PayPal', 'Klarna', 'Adyen', 'Square Payments'],
  };
  for (const [name, tools] of Object.entries(groups)) {
    const names = tools.filter((tool) =>
      stack
        .toLowerCase()
        .split(',')
        .some((s) => s.trim().toLowerCase() === tool.toLowerCase()),
    );
    if (names.length)
      findings.push(
        finding(
          'Technology',
          name,
          'Observed',
          names.join(', '),
          name === 'Measurement'
            ? 'Test a consented lead event through to a closed sale. Check for duplicate reporting.'
            : 'Verify the tools are still active and compare monthly fees with usage and workflow coverage.',
          source,
          'Operations',
        ),
      );
  }
  return {
    source,
    findings,
    note:
      'Exact host · historical dataset · ' +
      (findings.length ? 'selected business tools only' : 'no recognised business tools in the record'),
  };
}

export async function brand(t: Target, signal: AbortSignal): Promise<Batch> {
  if (t.brand.length < 3) throw Error('Brand too short for a reliable match.');
  const source = 'DNSniffer';
  const data = await json(
    'https://dnsniffer.com/api/v1/domains?limit=100&q=' + encodeURIComponent(t.brand),
    signal,
  );
  if (!Array.isArray(data.data)) throw Error('Domain index unavailable.');
  const rows = arr(data.data);
  const candidates = new Set<string>();
  for (const r of rows) {
    try {
      const other = website(str(r.name));
      if (other.domain !== t.domain && other.brand.includes(t.brand)) candidates.add(other.domain);
    } catch {
      continue;
    }
  }
  const sorted = [...candidates].sort((a, b) => a.length - b.length);
  return {
    source,
    note: 'Sample of ' + rows.length + ' index records. Similar names alone do not prove fraud.',
    findings: [
      finding(
        'Brand protection',
        'Similar domain names',
        sorted.length ? 'Review' : 'Observed',
        sorted.length
          ? sorted.length + ' possible matches · ' + sorted.slice(0, 10).join(', ')
          : 'No matches in this limited sample',
        'Remove owned domains and authorised partners. Have the brand owner verify reported confusion before acting. Avoid visiting unfamiliar domains.',
        source,
        'Brand owner',
      ),
    ],
  };
}

// A template keeps uploaded markup inert. Never attach these nodes to the active document.
export function savedPage(markup: string, t: Target, source = 'Saved HTML'): Batch {
  const template = document.createElement('template');
  template.innerHTML = markup;
  const root = template.content;

  const count = (selector: string) => root.querySelectorAll(selector).length;
  if (!count('title,h1,a,main,p')) throw Error('Choose a saved HTML page for this website.');
  const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (canonical && hostKey(new URL(canonical, t.url).href) !== hostKey(t.host))
    throw Error('The saved page has a different canonical host.');
  const { findings, query, shop } = marketing(root, source);
  const check = (area: string, name: string, n: number, action: string, good = n > 0) =>
    findings.push(
      finding(
        area,
        name,
        good ? 'Observed' : 'Review',
        n + ' in homepage HTML',
        action,
        source,
        area === 'SEO' ? 'Search lead' : 'Marketing',
      ),
    );
  const h1 = count('h1');
  check(
    'SEO',
    'Primary headings',
    h1,
    'Make the primary offer clear in the first heading. Check how it reads on a phone.',
    h1 === 1,
  );
  check(
    'SEO',
    'Structured data blocks',
    count('script[type="application/ld+json"]'),
    'Validate relevant business and product descriptions in the rich results tester. Other markup formats may also be present.',
  );
  check(
    'SEO',
    'Social preview image',
    count('meta[property="og:image"][content]'),
    'Preview the link in a message. Use a branded image that identifies the product.',
  );
  check(
    'Conversion',
    'Direct contact paths',
    count('a[href^="mailto:"],a[href^="tel:"],a[href*="contact" i]'),
    'Verify that visitors can reach a person, especially on mobile. Check alternative contact options.',
  );
  const forms = Array.from(root.querySelectorAll('form'));
  check(
    'Conversion',
    'Forms',
    forms.length,
    'Check the shortest route to a quote. Embedded schedulers or scripts may supply a separate path.',
    shop || forms.length > 0,
  );
  const longest = Math.max(
    0,
    ...forms
      .slice(0, 200)
      .map(
        (f) =>
          f.querySelectorAll('input[required]:not([type=hidden]),textarea[required],select[required]').length,
      ),
  );
  if (forms.length)
    check(
      'Conversion',
      'Most required fields in one form',
      longest,
      'Review the longest form. Test delaying optional qualification until after first contact.',
      longest <= 5,
    );
  const links = Array.from(root.querySelectorAll('a,button')).map(
    (a) => (a.textContent || '') + ' ' + (a.getAttribute('aria-label') || ''),
  );
  check(
    'Buyer confidence',
    'Customer proof links',
    links.filter((x) => /testimonials?|case studies|case study|reviews?|customer stories/i.test(x)).length,
    'Check for specific results with dates, customer permission and a clear baseline.',
  );
  check(
    'Buyer confidence',
    'Pricing links',
    links.filter((x) => /pricing|plans|rates|request a quote/i.test(x)).length,
    'Check whether buyers can find pricing or a clear route to a quote.',
    shop || links.some(x => /pricing|plans|rates|request a quote/i.test(x)),
  );
  check(
    'Buyer confidence',
    'Policy links',
    links.filter((x) => /privacy|terms|refund|return policy/i.test(x)).length,
    'Make terms and support routes easy to find before a purchase.',
  );
  return {
    source,
    findings,
    query,
    note: 'Homepage sample. Technology markers do not verify active tracking. Text checks use English keywords. Dynamic elements and other languages can be missed. Five required fields is a review prompt only.',
  };
}

export async function homepage(t: Target, signal: AbortSignal): Promise<Batch> {
  const options = { credentials: 'omit', referrerPolicy: 'no-referrer' } as const;
  async function read(response: Response, source: string) {
    if (!response.ok || !response.body) throw Error('Homepage unavailable.');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let markup = '';
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 4000000) {
        await reader.cancel();
        throw Error('Homepage exceeds 4 MB.');
      }
      markup += decoder.decode(value, { stream: true });
    }
    return savedPage(markup + decoder.decode(), t, source);
  }
  try {
    const direct = await fetch(t.url, { ...options, signal: AbortSignal.any([signal, AbortSignal.timeout(4500)]) });
    if (hostKey(direct.url) !== hostKey(t.host)) throw Error('Different website.');
    return await read(direct, 'Homepage HTML');
  } catch {
    signal.throwIfAborted();
    const response = await fetch('https://r.jina.ai/' + t.url, {
      ...options, signal, headers: { 'X-Return-Format': 'html' },
    });
    return read(response, 'Homepage HTML via Jina Reader');
  }
}
