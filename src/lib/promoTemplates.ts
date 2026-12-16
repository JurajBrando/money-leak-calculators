export type PromoKind = 'tool' | 'resource' | 'calculator' | 'report';

export interface PromoStoryInput {
  id?: string;
  kind?: PromoKind;
  /** Specific audience/problem hook. Use when the page already knows the audience. */
  hook?: string;
  description?: string;
  /** The visitor's query or the calculator fields; never pass contact-row contents. */
  query?: string;
  inputLabels?: string[];
  resultLabel?: string;
  path?: string;
}

export interface PromoStory {
  kind?: PromoKind;
  label: string;
  hook: string;
  hookSub: string;
  cardTitle: string;
  cardSub: string;
  toolTitle: string;
  searchLabel: string;
  searchValue: string;
  actionOne: string;
  actionTwo: string;
  detail: string;
  journey: string;
  ctaTitle: string;
  resultLabel: string;
  result: string;
  ctaSub: string;
  path: string;
}

type Preset = Partial<Omit<PromoStory, 'result' | 'path'>> & { path?: string };

const RESOURCE: Record<string, Preset> = {
  'res-sec-form-d': {
    label: 'SEC FILING DATA', hook: 'Want to spot companies raising private capital?',
    hookSub: 'Search structured SEC Form D notices and check the original filing.',
    cardTitle: 'START WITH A RECENT FILING', cardSub: 'Issuer, offering amount and filing date in quarterly source files.',
    toolTitle: 'SEC Form D offerings', searchLabel: 'FILTER THE FILINGS', searchValue: 'Issuer  ·  Date  ·  Offering amount',
    actionOne: 'Pick the filing period.', actionTwo: 'Open the issuer’s SEC filing before acting.',
    detail: 'A Form D notice does not prove that a round closed.',
    journey: 'FILTER  →  CHECK  →  RESEARCH', ctaTitle: 'Get the Form D data files.',
    ctaSub: 'Free public filing data. No signup.', path: '#res-sec-form-d',
  },
  'res-alltheplaces': {
    label: 'STORE LOCATIONS', hook: 'Need every location listed by a retail brand?',
    hookSub: 'Explore storefronts collected from public brand locators.',
    cardTitle: 'MAP A BRAND’S FOOTPRINT', cardSub: 'Compare chains, franchise locations and retail coverage.',
    toolTitle: 'AllThePlaces', searchLabel: 'FILTER LOCATION RECORDS', searchValue: 'Brand  ·  Country  ·  Store locator',
    actionOne: 'Choose a brand or market.', actionTwo: 'Review locations and source freshness.',
    detail: 'Coverage depends on which public store locators are supported.',
    journey: 'FILTER  →  MAP  →  DOWNLOAD', ctaTitle: 'Download the location data.',
    ctaSub: 'Free open data. No signup.', path: '#res-alltheplaces',
  },
  'res-gleif': {
    label: 'COMPANY OWNERSHIP', hook: 'Who is the parent company behind this legal entity?',
    hookSub: 'Search LEI records and reported parent relationships.',
    cardTitle: 'FOLLOW THE REPORTED PARENT', cardSub: 'Look up identifiers, legal names and accounting links.',
    toolTitle: 'GLEIF legal entities', searchLabel: 'SEARCH THE LEI DATA', searchValue: 'Company name  ·  LEI  ·  Parent',
    actionOne: 'Find the legal entity.', actionTwo: 'Review its reported parent records.',
    detail: 'Reported accounting parents are not a complete ownership map.',
    journey: 'SEARCH  →  TRACE  →  VERIFY', ctaTitle: 'Get the LEI company data.',
    ctaSub: 'Free public data. No signup.', path: '#res-gleif',
  },
  'res-fedspend': {
    label: 'FEDERAL AWARDS', hook: 'Which suppliers just won federal work?',
    hookSub: 'Review recent US contract awards from a rolling public dataset.',
    cardTitle: 'START WITH NEW AWARDS', cardSub: 'Search agencies, vendors, sectors and award values.',
    toolTitle: 'US federal contract awards', searchLabel: 'FILTER RECENT AWARDS', searchValue: 'Agency  ·  Supplier  ·  Award date',
    actionOne: 'Choose a date range or sector.', actionTwo: 'Check the original USAspending record.',
    detail: 'Award records show public spending activity, not future demand.',
    journey: 'FILTER  →  VERIFY  →  RESEARCH', ctaTitle: 'Download the recent award data.',
    ctaSub: 'Free public data. No signup.', path: '#res-fedspend',
  },
  'res-usaspending': {
    label: 'FEDERAL SPENDING', hook: 'See where federal contract dollars are going.',
    hookSub: 'Search official US award and spending records by agency or supplier.',
    cardTitle: 'FOLLOW THE PUBLIC AWARDS', cardSub: 'Review agencies, recipients, dates and award amounts.',
    toolTitle: 'USAspending', searchLabel: 'FILTER AWARD RECORDS', searchValue: 'Agency  ·  Supplier  ·  Award date',
    actionOne: 'Set a timeframe and buyer.', actionTwo: 'Open the source record for context.',
    detail: 'Use each award as a research lead; check the underlying record.',
    journey: 'SEARCH  →  CHECK  →  EXPORT', ctaTitle: 'Get the USAspending data.',
    ctaSub: 'Free official data. No signup.', path: '#res-usaspending',
  },
  'res-edgar': {
    label: 'PUBLIC COMPANY FILINGS', hook: 'What changed in a public company’s latest filing?',
    hookSub: 'Search SEC filings and financial facts at the source.',
    cardTitle: 'START WITH THE COMPANY EVENT', cardSub: 'Find annual reports, current filings and XBRL facts.',
    toolTitle: 'SEC EDGAR filings', searchLabel: 'SEARCH THE FILINGS', searchValue: 'Company  ·  Filing type  ·  Date',
    actionOne: 'Choose a company or event.', actionTwo: 'Open the original SEC filing.',
    detail: 'Read the filing context before treating a change as a signal.',
    journey: 'SEARCH  →  READ  →  VERIFY', ctaTitle: 'Explore SEC filing data.',
    ctaSub: 'Free public records. No signup.', path: '#res-edgar',
  },
  'res-overture': {
    label: 'LEAD DATA', hook: 'Need local businesses for your next campaign?',
    hookSub: 'Search a worldwide places file by trade and location.',
    cardTitle: 'A BUSINESS LIST, READY TO FILTER',
    cardSub: 'Name, category, address and contacts where the source has them.',
    toolTitle: 'Overture Maps places', searchLabel: 'SEARCH THE PLACES FILE',
    searchValue: 'Trade  ·  Country  ·  City',
    actionOne: 'Choose a country and business type.', actionTwo: 'Keep the rows that fit your territory.',
    detail: 'Phone, website, email and social fields appear where available.',
    journey: 'FILTER  →  REVIEW  →  DOWNLOAD', ctaTitle: 'Get the Overture places file.',
    ctaSub: 'Free data download. No signup.', path: '#res-overture',
  },
  'res-dnsniffer': {
    label: 'DOMAIN DATA', hook: 'Looking for every domain built around a keyword?',
    hookSub: 'Search registered names, certificates and first-seen dates.',
    cardTitle: 'START WITH A WORD OR BRAND',
    cardSub: 'Filter the domain index by keyword and top-level domain.',
    toolTitle: 'DNSniffer domain index', searchLabel: 'SEARCH THE DOMAIN DATA',
    searchValue: 'Keyword  ·  TLD  ·  First seen',
    actionOne: 'Choose a keyword or suffix.', actionTwo: 'Review the registered names and dates.',
    detail: 'A domain match is a lead to check, not proof of ownership or fraud.',
    journey: 'SEARCH  →  REVIEW  →  EXPORT', ctaTitle: 'Download the domain data.',
    ctaSub: 'Free files and tools. No signup.', path: '#res-dnsniffer',
  },
  'res-ads': {
    label: 'ADVERTISER DATA', hook: 'Want to see which companies are buying Google ads?',
    hookSub: 'Explore a dated, weekly advertiser list from Google.',
    cardTitle: 'FOLLOW AD BUYING OVER TIME',
    cardSub: 'Filter advertiser records by week and market.',
    toolTitle: 'Google Ads advertiser report', searchLabel: 'CHOOSE A REPORT',
    searchValue: 'Week  ·  Advertiser  ·  Country',
    actionOne: 'Pick the report week.', actionTwo: 'Review advertisers and source fields.',
    detail: 'A listing shows an advertiser signal; verify current activity before acting.',
    journey: 'SELECT  →  FILTER  →  DOWNLOAD', ctaTitle: 'Get the advertiser report.',
    ctaSub: 'Download the data free. No signup.', path: '#res-ads',
  },
  'res-companies': {
    label: 'COMPANY DATA', hook: 'Need company size and industry beside the domain?',
    hookSub: 'Start with a broad company file you can filter yourself.',
    cardTitle: 'COMPANY RECORDS IN ONE FILE',
    cardSub: 'Domains, size bands and industries for account research.',
    toolTitle: 'Company list', searchLabel: 'FILTER YOUR DOWNLOAD',
    searchValue: 'Industry  ·  Country  ·  Company size',
    actionOne: 'Choose the firms that fit.', actionTwo: 'Join them to your own account list.',
    detail: 'Use size and industry as screening cues, then verify the company.',
    journey: 'FILTER  →  MATCH  →  REVIEW', ctaTitle: 'Download the company file.',
    ctaSub: 'Free data download. No signup.', path: '#res-companies',
  },
  'res-fsq': {
    label: 'PLACE DATA', hook: 'Missing businesses in your local place search?',
    hookSub: 'Cross-check a second worldwide venue dataset.',
    cardTitle: 'A SECOND SOURCE FOR PLACES',
    cardSub: 'Names, categories, addresses, phones and websites where listed.',
    toolTitle: 'Foursquare Open Source Places', searchLabel: 'GET THE PLACE DATA',
    searchValue: 'Country  ·  Category  ·  Location',
    actionOne: 'Accept the source terms once.', actionTwo: 'Download a full monthly Parquet release.',
    detail: 'Use it to fill gaps or compare category coverage.',
    journey: 'ACCESS  →  FILTER  →  COMPARE', ctaTitle: 'Get the Foursquare place data.',
    ctaSub: 'Free after one access step. No per-record fee.', path: '#res-fsq',
  },
  'res-wdc': {
    label: 'WEBSITE DATA', hook: 'Need business details already marked up on websites?',
    hookSub: 'Search LocalBusiness schema from 1.4 million sites.',
    cardTitle: 'START WITH STRUCTURED WEB DATA',
    cardSub: 'Compare business names, categories and public fields.',
    toolTitle: 'Web Data Commons markup', searchLabel: 'FIND A BUSINESS RECORD',
    searchValue: 'LocalBusiness  ·  Website  ·  Category',
    actionOne: 'Filter the published markup.', actionTwo: 'Check the source website before reuse.',
    detail: 'Structured data can be incomplete or out of date.',
    journey: 'FILTER  →  VERIFY  →  EXPORT', ctaTitle: 'Download the markup data.',
    ctaSub: 'Free resource. No signup.', path: '#res-wdc',
  },
  'res-owi': {
    label: 'WEB DATA', hook: 'Need a daily snapshot of the public web?',
    hookSub: 'Explore a crawl organized into 941 collections.',
    cardTitle: 'PICK THE COLLECTION YOU NEED',
    cardSub: 'Find web pages and records across focused datasets.',
    toolTitle: 'Open Web Index', searchLabel: 'CHOOSE A COLLECTION',
    searchValue: 'Collection  ·  Query  ·  Date',
    actionOne: 'Select the dataset that fits.', actionTwo: 'Pull the records you need.',
    detail: 'Some collections require an account to access the source.',
    journey: 'BROWSE  →  SELECT  →  DOWNLOAD', ctaTitle: 'Explore the Open Web Index.',
    ctaSub: 'Browse the free resource. Source access may require login.', path: '#res-owi',
  },
  'res-uscompanies': {
    label: 'US COMPANY DATA', hook: 'Need a broad list of US companies in one place?',
    hookSub: 'Search the company records published by state sources.',
    cardTitle: 'START WITH THE STATE RECORDS',
    cardSub: 'Company names, registration details and source links.',
    toolTitle: 'US company registry', searchLabel: 'FILTER THE COMPANY FILE',
    searchValue: 'State  ·  Status  ·  Company',
    actionOne: 'Pick a state or source.', actionTwo: 'Check each official record.',
    detail: 'Coverage and field availability vary by state.',
    journey: 'FILTER  →  CHECK  →  DOWNLOAD', ctaTitle: 'Get the US company file.',
    ctaSub: 'Free public-record resource. No signup.', path: '#res-uscompanies',
  },
  'res-worldfirms': {
    label: 'OWNERSHIP DATA', hook: 'Need to map the company behind a legal entity?',
    hookSub: 'Look up reported parent links for entities with an LEI.',
    cardTitle: 'FOLLOW REPORTED PARENT LINKS',
    cardSub: 'Explore 3.3 million legal entities in the LEI dataset.',
    toolTitle: 'World firms and ownership', searchLabel: 'SEARCH THE ENTITY FILE',
    searchValue: 'Legal name  ·  LEI  ·  Parent',
    actionOne: 'Find a legal entity.', actionTwo: 'Review its reported parent records.',
    detail: 'Accounting-parent links are not a complete beneficial-ownership map.',
    journey: 'SEARCH  →  TRACE  →  VERIFY', ctaTitle: 'Download the LEI company data.',
    ctaSub: 'Free data download. No signup.', path: '#res-worldfirms',
  },
  'res-openregistry': {
    label: 'COMPANY REGISTERS', hook: 'Need company-register history across countries?',
    hookSub: 'Compare five national registry snapshots in one workflow.',
    cardTitle: 'COMPARE NATIONAL REGISTERS',
    cardSub: 'Australia, Czechia, France, Norway and New Zealand.',
    toolTitle: 'Open registry snapshots', searchLabel: 'CHOOSE A REGISTER',
    searchValue: 'Country  ·  Snapshot date  ·  Company',
    actionOne: 'Choose a country snapshot.', actionTwo: 'Check the source and record date.',
    detail: 'Each register has its own update schedule and fields.',
    journey: 'SELECT  →  CHECK  →  COMPARE', ctaTitle: 'Get the register snapshots.',
    ctaSub: 'Free source files. No signup.', path: '#res-openregistry',
  },
  'res-ukch': {
    label: 'UK COMPANY DATA', hook: 'Need the UK company register in one daily file?',
    hookSub: 'Download the full Companies House data package.',
    cardTitle: 'THE WHOLE REGISTER, REFRESHED DAILY',
    cardSub: 'Find company records and verify them at the official source.',
    toolTitle: 'UK Companies House', searchLabel: 'FILTER THE REGISTER',
    searchValue: 'Company number  ·  Name  ·  Status',
    actionOne: 'Find a company record.', actionTwo: 'Open the official Companies House entry.',
    detail: 'The source file is broad; confirm the latest status at Companies House.',
    journey: 'SEARCH  →  VERIFY  →  DOWNLOAD', ctaTitle: 'Download the UK register.',
    ctaSub: 'Free public data. No signup.', path: '#res-ukch',
  },
  'res-technographics': {
    label: 'TECH LIST', hook: 'Selling to businesses running a specific platform?',
    hookSub: 'Find websites by the technologies observed on them.',
    cardTitle: 'PROSPECT BY THE SOFTWARE THEY RUN',
    cardSub: '33.4 million business sites with technology and company fields.',
    toolTitle: 'Website technology list', searchLabel: 'SEARCH A TECHNOLOGY',
    searchValue: 'Shopify  ·  HubSpot  ·  WordPress',
    actionOne: 'Filter for the platform you serve.', actionTwo: 'Review each matched website.',
    detail: 'Company and contact fields appear when present in the source.',
    journey: 'SEARCH  →  REVIEW  →  EXPORT', ctaTitle: 'Get the technology list.',
    ctaSub: 'Full data download. Free. No signup.', path: '#res-technographics',
  },
};

function safe(value: string, limit = 180) {
  return value
    .replace(/[\w.+-]+@[\w.-]+\.[A-Z]{2,}/gi, 'contact details')
    .replace(/https?:\/\/\S+/gi, 'source link')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit);
}

function makeDefault(title: string, finding: string, input: PromoStoryInput): PromoStory {
  const type = input.kind ?? 'report';
  const rawId = (input.id ?? '').toLowerCase();
  const topic = `${rawId} ${title} ${input.description ?? ''}`.toLowerCase();
  const query = safe(input.query ?? '', 90);
  const inputs = (input.inputLabels ?? []).map((value) => safe(value, 34)).filter(Boolean).slice(0, 3);
  const output = safe(finding, 116) || 'Your result is ready to review.';
  const path = input.path ?? (input.id ? `#${input.id}` : /missed lead|appointment|patient|quote|booking/.test(topic)
    ? '/tools/missed-lead-follow-up-calculator/'
    : '#start');

  if (type === 'resource') {
    const preset = RESOURCE[rawId];
    if (preset) return {
      label: 'FREE RESOURCE', hook: '', hookSub: '', cardTitle: '', cardSub: '', toolTitle: '', searchLabel: '', searchValue: '',
      actionOne: '', actionTwo: '', detail: '', journey: '', ctaTitle: '', resultLabel: 'RESOURCE HIGHLIGHT', result: output,
      ctaSub: '', path, ...preset,
    } as PromoStory;
    return {
      label: 'FREE RESOURCE', hook: `Need a usable ${safe(title, 60)} file?`,
      hookSub: safe(input.description ?? 'Start with the exact source and its available fields.', 118),
      cardTitle: 'OPEN THE SOURCE FILE', cardSub: safe(input.description ?? title, 110),
      toolTitle: safe(title, 60), searchLabel: 'WHAT TO CHECK',
      searchValue: query || 'Coverage  ·  Date  ·  Fields',
      actionOne: 'Choose the records you need.', actionTwo: 'Check the source and update date.',
      detail: 'Review source coverage before using the data.', journey: 'BROWSE  →  CHECK  →  DOWNLOAD',
      ctaTitle: `Download ${safe(title, 50)}.`, resultLabel: 'RESOURCE HIGHLIGHT', result: output,
      ctaSub: 'Free resource. No signup.', path,
    };
  }

  if (rawId === 'tool-lead-studio') {
    return {
      label: 'LEAD STUDIO LITE', hook: 'Which prospects still need a reply?',
      hookSub: 'Follow a conversation across the mailboxes you manage.',
      cardTitle: 'ONE INBOX FOR YOUR TEAM', cardSub: 'Keep replies and bounces together.',
      toolTitle: 'Lead Studio Lite', searchLabel: 'CAMPAIGN ACTIVITY', searchValue: 'Sent  ·  Replied  ·  Bounced',
      actionOne: 'Open your unified inbox.', actionTwo: 'Pick the conversation that needs a reply.',
      detail: 'The sequence stops when a prospect replies.',
      journey: 'SEND  →  CHECK  →  REPLY', ctaTitle: 'Download Lead Studio Lite.',
      resultLabel: 'DESKTOP APP', result: output, ctaSub: 'Get the desktop tool for free.', path,
    };
  }

  if (title === 'Website audit') {
    return {
      label: 'WEBSITE AUDIT', hook: 'Where could your website be losing customers?',
      hookSub: 'Check the steps between finding your business and getting in touch.',
      cardTitle: 'START WITH A WEBSITE', cardSub: 'Review the public evidence behind each flag.',
      toolTitle: 'Website audit', searchLabel: 'REVIEW THE FINDINGS', searchValue: 'Visibility  ·  Trust  ·  Enquiries',
      actionOne: 'Enter the business website.', actionTwo: 'Pick the first issue worth fixing.',
      detail: 'Check flagged items before treating them as problems.',
      journey: 'CHECK  →  PRIORITISE  →  FIX', ctaTitle: 'Get your free website audit.',
      resultLabel: 'AUDIT FINDINGS', result: output, ctaSub: 'Save the report as a PDF or CSV.', path,
    };
  }

  if (type === 'calculator') {
    const product = safe(title.replace(/\s+estimate$/i, '').replace(/\s+report$/i, ''), 48);
    const question = safe(input.hook ?? input.description?.split(/[.!?]/)[0] ?? title, 100);
    return {
      label: 'CALCULATOR', hook: question.endsWith('?') ? question : `${question}?`,
      hookSub: safe(input.description ?? 'Put your own numbers against the decision.', 112),
      cardTitle: 'PUT IN YOUR REAL NUMBERS',
      cardSub: inputs.length ? inputs.join('  ·  ') : (query || 'Cost  ·  Volume  ·  Expected value'),
      toolTitle: product, searchLabel: 'YOUR INPUTS',
      searchValue: query || inputs.join('  ·  ') || 'Price  ·  Cost  ·  Volume',
      actionOne: rawId === 'highlevel' ? 'Compare your software bill with one plan.' : 'Enter your own figures.',
      actionTwo: rawId === 'highlevel' ? 'Separate savings from potential profit.' : 'Change one input and compare estimates.',
      detail: safe(input.description ?? 'The output is an estimate based on the values you enter.', 112),
      journey: 'INPUT  →  CALCULATE  →  COMPARE',
      ctaTitle: 'See what your numbers say.', resultLabel: input.resultLabel || 'YOUR RESULT', result: output,
      ctaSub: 'Download the full estimate. Free. No signup.', path,
    };
  }

  if (/tech-filter|technology filter|technology search|websites by technology/.test(topic)) {
    const term = query || 'Shopify';
    const hook = input.hook || (/shopify/i.test(term) ? 'Selling services to Shopify stores?' : `Looking for ${term} websites?`);
    return {
      label: 'TECH LIST', hook, hookSub: 'Build a prospect list from the software these sites run.',
      cardTitle: 'PROSPECT BY THE PLATFORM', cardSub: `${term} sites for the services you provide.`,
      toolTitle: 'Find sites by technology', searchLabel: 'SEARCH', searchValue: term,
      actionOne: `Search ${term}.`, actionTwo: 'Review matching business websites.',
      detail: 'Technology, company and contact details where available.',
      journey: 'FILTER  →  REVIEW  →  EXPORT', ctaTitle: `Get the ${term} website list.`,
      resultLabel: 'MATCHES IN THIS SEARCH', result: output, ctaSub: 'Export the full CSV. Free. No signup.', path,
    };
  }

  if (/overture|map lead|lead list|tool-overture/.test(topic)) {
    const parts = query.split(/[·|,]/).map((part) => part.trim()).filter(Boolean);
    const trade = parts[0] || 'local business';
    const location = parts[1] || 'your city';
    return {
      label: 'LEAD LIST', hook: input.hook || `Need local ${trade.toLowerCase()} leads?`,
      hookSub: 'Build a city-by-city list from open map data.',
      cardTitle: 'SEARCH BY TRADE + CITY', cardSub: `${trade} listings in ${location}.`,
      toolTitle: 'Build a lead list from the map', searchLabel: 'SEARCH',
      searchValue: query || `${trade}  ·  City  ·  Contact details`,
      actionOne: `Choose ${location}.`, actionTwo: `Filter for ${trade} listings.`,
      detail: 'Keep phone, website or email fields where they are listed.',
      journey: 'FILTER  →  REVIEW  →  EXPORT', ctaTitle: `Export your ${trade.toLowerCase()} list.`,
      resultLabel: 'MATCHES IN THIS SEARCH', result: output, ctaSub: 'Download the CSV. Free. No signup.', path,
    };
  }

  if (/brand protection|brand lookalike|lookalike|fake shop|warning list/.test(topic)) {
    const compare = /comparison|new lookalike/.test(topic);
    const warning = /warning/.test(topic);
    const queryText = query || 'Your brand  ·  Official domain  ·  Exclusions';
    const hook = input.hook || (compare ? 'Which lookalikes appeared since your last scan?'
      : warning ? 'Do any lookalikes match a fake-shop warning list?'
        : 'Could copycat domains be using your brand?');
    return {
      label: 'BRAND REPORT', hook,
      hookSub: compare ? 'Compare two scans to find domains that appeared since the last check.'
        : warning ? 'Check candidate domains against a named warning-list export.'
          : 'Find lookalikes and review the evidence behind each match.',
      cardTitle: warning ? 'CHECK THE WARNING LIST' : compare ? 'COMPARE TWO SCANS' : 'SEARCH YOUR BRAND',
      cardSub: warning ? 'Exact matches show the source and date.' : compare ? 'New domains appear beside the previous scan.' : 'Similarity is a review signal, not proof of fraud.',
      toolTitle: safe(title, 60), searchLabel: warning ? 'CANDIDATES + WARNING LIST' : compare ? 'PREVIOUS SCAN + NEW SCAN' : 'BRAND + OFFICIAL DOMAIN',
      searchValue: queryText,
      actionOne: warning ? 'Upload the warning-list CSV.' : compare ? 'Drop in two scan exports.' : 'Enter a store domain and exclusions.',
      actionTwo: warning ? 'Review exact matches and their source.' : compare ? 'Review newly appeared domains.' : 'Check strongest matches first.',
      detail: 'Verify domain ownership before treating a match as abuse.',
      journey: 'SCAN  →  VERIFY  →  EXPORT',
      ctaTitle: compare ? 'Download the new-domain list.' : warning ? 'Export the warning matches.' : 'Get your brand report.',
      resultLabel: 'CANDIDATES TO REVIEW', result: output,
      ctaSub: 'Full evidence download. Free. No signup.', path,
    };
  }

  if (/campaign|utm|qr code/.test(topic)) {
    const qr = /qr code|campaign-link/.test(topic);
    return {
      label: qr ? 'UTM + QR BUILDER' : 'CAMPAIGN TOOL',
      hook: input.hook || (qr ? 'Need a trackable campaign link and QR code?' : 'Can you trust every campaign URL?'),
      hookSub: qr ? 'Build a tagged destination for ads, flyers or signs.' : 'Find missing, inconsistent and duplicate UTM tags before launch.',
      cardTitle: qr ? 'TAG IT ONCE. TRACK IT ANYWHERE.' : 'CHECK THE LINKS BEFORE THEY GO LIVE',
      cardSub: qr ? 'Add source, medium and campaign labels.' : 'Set your preferred naming and compare every campaign URL.',
      toolTitle: qr ? 'UTM link + QR code builder' : 'Fix My Campaign URLs', searchLabel: qr ? 'YOUR CAMPAIGN TAGS' : 'YOUR CAMPAIGN LINKS',
      searchValue: query || 'Source  ·  Medium  ·  Campaign',
      actionOne: qr ? 'Enter the destination and campaign tags.' : 'Upload a campaign URL export.',
      actionTwo: qr ? 'Download the tagged link and QR image.' : 'Preview corrected links and duplicates.',
      detail: qr ? 'The QR image is created in your browser.' : 'Keep the originals beside the suggested fixes.',
      journey: qr ? 'TAG  →  BUILD  →  DOWNLOAD' : 'AUDIT  →  FIX  →  EXPORT',
      ctaTitle: qr ? 'Get your campaign link and QR.' : 'Download corrected campaign links.',
      resultLabel: qr ? 'TAGGED CAMPAIGN LINK' : 'LINKS TO REVIEW', result: output,
      ctaSub: 'Free tool and downloads. No signup.', path,
    };
  }

  if (/price|stock|snapshot/.test(topic)) {
    return {
      label: 'PRICE + STOCK', hook: input.hook || 'Did a competitor change price or run out of stock?',
      hookSub: 'Compare saved product-page snapshots side by side.',
      cardTitle: 'FIND PRICE DROPS AND SELL-OUTS',
      cardSub: 'Extract product, price and stock from two saved pages.',
      toolTitle: 'Price & Stock Snapshot Compare', searchLabel: 'PREVIOUS + CURRENT SNAPSHOT',
      searchValue: query || 'SKU  ·  Price  ·  Stock status',
      actionOne: 'Upload the earlier page export.', actionTwo: 'Compare it with the latest snapshot.',
      detail: 'See matched products and the changes worth checking.',
      journey: 'EXTRACT  →  COMPARE  →  EXPORT', ctaTitle: 'Download the product changes.',
      resultLabel: 'CHANGES FOUND', result: output, ctaSub: 'Free report and CSV. No signup.', path,
    };
  }

  if (/seo|keyword scorecard/.test(topic)) {
    return {
      label: 'SEO SCORECARD', hook: input.hook || 'Which search terms are gaining ground—and which are slipping?',
      hookSub: 'Compare clicks, impressions, CTR and ranking movement.',
      cardTitle: 'COMPARE TWO SEARCH EXPORTS',
      cardSub: 'See movement for each keyword, not one blended score.',
      toolTitle: 'SEO Keyword Scorecard', searchLabel: 'PREVIOUS + CURRENT CSV',
      searchValue: query || 'Keyword  ·  Clicks  ·  Impressions  ·  Position',
      actionOne: 'Drop in the earlier Search Console export.', actionTwo: 'Compare it with the current period.',
      detail: 'Spot ranking changes and terms worth investigating.',
      journey: 'COMPARE  →  PRIORITIZE  →  EXPORT', ctaTitle: 'Get your keyword scorecard.',
      resultLabel: 'KEYWORDS IN THE SCORECARD', result: output, ctaSub: 'Full CSV and printable report. Free.', path,
    };
  }

  if (/landing page|lighthouse|accessibility|page speed/.test(topic)) {
    return {
      label: 'MOBILE PAGE CHECK', hook: input.hook || 'What is slowing your landing page down on mobile?',
      hookSub: 'Turn a Lighthouse export into fixes your team can act on.',
      cardTitle: 'START WITH THE BIGGEST FIXES',
      cardSub: 'Mobile performance and accessibility, ranked by priority.',
      toolTitle: 'Landing Page Check', searchLabel: 'UPLOAD A LIGHTHOUSE JSON',
      searchValue: query || 'Speed  ·  Accessibility  ·  Affected audits',
      actionOne: 'Drop in the Lighthouse report.', actionTwo: 'Start with the fixes affecting visitors.',
      detail: 'Each item points back to the audit evidence.',
      journey: 'UPLOAD  →  PRIORITIZE  →  EXPORT', ctaTitle: 'Get your prioritized fix list.',
      resultLabel: 'FIXES TO REVIEW', result: output, ctaSub: 'CSV and printable report. Free. No signup.', path,
    };
  }

  if (/job priority|constrained hour/.test(topic)) {
    return {
      label: 'JOB PRIORITY', hook: input.hook || 'Which job should your crew take first?',
      hookSub: 'Rank work by contribution per constrained hour.',
      cardTitle: 'COMPARE THE BOTTLENECK',
      cardSub: 'Crew hours for contractors. Treatment-room hours for clinics.',
      toolTitle: 'Job Priority Calculator', searchLabel: 'JOB  ·  CONTRIBUTION  ·  HOURS',
      searchValue: query || 'Revenue  ·  Variable cost  ·  Crew hours',
      actionOne: 'Enter the contribution from each job.', actionTwo: 'Rank jobs by value per scarce hour.',
      detail: 'A $500 job over five hours earns $100 per constrained hour.',
      journey: 'ENTER  →  RANK  →  CHOOSE', ctaTitle: 'Download your job ranking.',
      resultLabel: 'TOP CONTRIBUTION RATE', result: output, ctaSub: 'Free worksheet and CSV. No signup.', path,
    };
  }

  if (/crew size|finish sooner|project crash/.test(topic)) {
    return {
      label: 'CREW CALCULATOR', hook: input.hook || 'Will adding another person really finish the job sooner?',
      hookSub: 'Compare finish dates, labor cost and coordination overhead.',
      cardTitle: 'COMPARE CREW SIZES', cardSub: 'Include onboarding and the extra coordination work.',
      toolTitle: 'Crew Size Calculator', searchLabel: 'CURRENT CREW  ·  PROPOSED CREW',
      searchValue: query || 'People  ·  Hours  ·  Labor cost',
      actionOne: 'Set the current crew and deadline.', actionTwo: 'Test the extra person against the schedule.',
      detail: 'See cost per day saved before assigning more people.',
      journey: 'COMPARE  →  PRICE  →  DECIDE', ctaTitle: 'See the crew-size trade-off.',
      resultLabel: 'ESTIMATED RESULT', result: output, ctaSub: 'Download the worksheet. Free. No signup.', path,
    };
  }

  if (/profitability|profitable|break-even|margin/.test(topic)) {
    return {
      label: 'PROFIT CALCULATOR', hook: input.hook || 'Are your sales covering every cost?',
      hookSub: 'Separate revenue, direct costs and operating expenses.',
      cardTitle: 'PUT THE WHOLE PICTURE IN',
      cardSub: 'Price, units, fixed costs and variable costs.',
      toolTitle: 'Am I Profitable?', searchLabel: 'YOUR BUSINESS NUMBERS',
      searchValue: query || 'Revenue  ·  COGS  ·  Operating costs',
      actionOne: 'Enter sales and cost figures.', actionTwo: 'Compare gross profit, net profit and break-even.',
      detail: 'See the assumptions beside the result.',
      journey: 'INPUT  →  CALCULATE  →  REVIEW', ctaTitle: 'Download the profitability report.',
      resultLabel: 'YOUR PROFIT RESULT', result: output, ctaSub: 'Free calculator and CSV. No signup.', path,
    };
  }

  if (/product advertising limits|product-ad-limits|break-even roas|maximum acquisition cost/.test(topic)) {
    return {
      label: 'AD SPEND LIMITS', hook: input.hook || 'How much can you spend to acquire a customer and keep margin?',
      hookSub: 'Calculate break-even ROAS and max acquisition cost by product.',
      cardTitle: 'FIND YOUR CEILING BEFORE YOU SCALE', cardSub: 'Include product cost, fees, fulfillment and shipping.',
      toolTitle: 'Product Advertising Limits', searchLabel: 'UPLOAD YOUR PRODUCT OR ORDER EXPORT',
      searchValue: query || 'Selling price  ·  Unit costs  ·  Fees',
      actionOne: 'Map the price and cost columns.', actionTwo: 'Compare each product’s ad-spend ceiling.',
      detail: 'Break-even is a ceiling; your target ROAS should leave room for profit.',
      journey: 'UPLOAD  →  CALCULATE  →  PRIORITIZE', ctaTitle: 'Get your product ad-spend limits.',
      resultLabel: 'PRODUCTS ANALYZED', result: output, ctaSub: 'Free CSV and report. No signup.', path,
    };
  }

  if (/discount/.test(topic)) {
    return {
      label: 'DISCOUNT CALCULATOR', hook: input.hook || 'How many extra units must a discount sell to protect profit?',
      hookSub: 'Compare contribution before and after the price cut.',
      cardTitle: 'PRICE CUT  ·  UNIT COST  ·  SALES',
      cardSub: 'See the extra unit lift needed to preserve contribution.',
      toolTitle: 'Discount volume calculator', searchLabel: 'YOUR PROMOTION',
      searchValue: query || 'Original price  ·  Cost  ·  Discount',
      actionOne: 'Enter the product margin.', actionTwo: 'See how much more volume the discount requires.',
      detail: 'The estimate uses the numbers you enter.',
      journey: 'INPUT  →  COMPARE  →  DECIDE', ctaTitle: 'See the unit lift before you discount.',
      resultLabel: 'EXTRA UNITS REQUIRED', result: output, ctaSub: 'Download the calculator results. Free.', path,
    };
  }

  if (/investment return|return on investment|\broi\b/.test(topic)) {
    return {
      label: 'INVESTMENT RETURN', hook: input.hook || 'Did this investment earn more than it cost?',
      hookSub: 'Compare the investment cost with the total proceeds.',
      cardTitle: 'COUNT THE FULL RETURN', cardSub: 'Keep cost and proceeds in the same currency.',
      toolTitle: 'ROI Calculator', searchLabel: 'YOUR INVESTMENT FIGURES', searchValue: query || 'Investment cost  ·  Total proceeds',
      actionOne: 'Enter the amount invested.', actionTwo: 'Compare proceeds with the original cost.',
      detail: 'ROI does not include timing or risk unless you add them separately.',
      journey: 'ENTER  →  CALCULATE  →  REVIEW', ctaTitle: 'See the return on your investment.',
      resultLabel: 'CALCULATED ROI', result: output, ctaSub: 'Free calculator and CSV. No signup.', path,
    };
  }

  if (/missed lead|appointment|patient|quote|booking/.test(topic)) {
    return {
      label: 'FREE FOLLOW-UP CALCULATOR', hook: input.hook || 'What would it take to break even on follow-up?',
      hookSub: 'Use your inquiry counts, booking rate and follow-up cost in the free calculator.',
      cardTitle: 'TRY YOUR OWN NUMBERS',
      cardSub: inputs.length ? inputs.join('  ·  ') : 'Missed inquiries  ·  Booking rate  ·  Monthly follow-up cost',
      toolTitle: safe(title, 56), searchLabel: 'YOUR INQUIRY FLOW',
      searchValue: query || 'Inquiries  ·  Recovery rate  ·  Job value  ·  Margin  ·  Cost',
      actionOne: 'Enter your missed inquiries and expected recovery rate.', actionTwo: 'Compare expected bookings with your break-even target.',
      detail: 'Scenario estimate only. Your actual results may differ.',
      journey: 'INPUT  →  ESTIMATE  →  COMPARE', ctaTitle: 'Try the free follow-up calculator.',
      resultLabel: 'YOUR SCENARIO ESTIMATE', result: output,
      ctaSub: 'Use the free calculator and download your CSV. No signup.', path,
    };
  }

  if (/invoice|receipt|site order|marked-up plan/.test(topic)) {
    const invoice = /invoice|receipt/.test(topic);
    return {
      label: 'DOCUMENT TO CSV', hook: invoice ? 'Still typing every invoice line into a spreadsheet?' : 'Still retyping notes from a site order or marked-up plan?',
      hookSub: invoice ? 'Turn a photo or PDF into rows you can check and export.' : 'Turn the page into an editable list of items and instructions.',
      cardTitle: invoice ? 'UPLOAD THE INVOICE' : 'UPLOAD THE SITE PAGE',
      cardSub: invoice ? 'Line items, quantities and totals where legible.' : 'Items, dimensions and notes where legible.',
      toolTitle: safe(title, 56), searchLabel: 'PHOTO  ·  SCAN  ·  PDF',
      searchValue: query || 'Upload  ·  Review  ·  Correct',
      actionOne: 'Upload the page.', actionTwo: 'Check the extracted rows before export.',
      detail: 'The file stays in your browser; correct any uncertain text.',
      journey: 'UPLOAD  →  REVIEW  →  DOWNLOAD', ctaTitle: invoice ? 'Get invoice lines into CSV.' : 'Turn the site page into a list.',
      resultLabel: 'ROWS READY TO REVIEW', result: output, ctaSub: 'Free tool. No signup.', path,
    };
  }

  if (/clean.*lead|lead list cleaner/.test(topic)) {
    return {
      label: 'LEAD LIST CLEANER', hook: 'How much of your list is duplicate, junk or unusable?',
      hookSub: 'Check it before you pay to contact it.',
      cardTitle: 'FIND THE ROWS WORTH KEEPING', cardSub: 'Duplicates, malformed addresses and free mailboxes are separated.',
      toolTitle: 'Lead list cleaner', searchLabel: 'PASTE EMAILS OR CSV ROWS',
      searchValue: query || 'Keep  ·  Duplicate  ·  Junk  ·  Free mailbox',
      actionOne: 'Paste the list.', actionTwo: 'Review the reason beside every row.',
      detail: 'Download a cleaned file with only the rows you keep.',
      journey: 'PASTE  →  CLEAN  →  EXPORT', ctaTitle: 'Download the clean lead list.',
      resultLabel: 'ROWS BY VERDICT', result: output, ctaSub: 'Free tool and CSV. No signup.', path,
    };
  }

  if (/email verifier|email check|addresses that cannot receive/.test(topic)) {
    return {
      label: 'EMAIL CHECK', hook: 'Which addresses look risky before you send?',
      hookSub: 'Catch typos, dead domains and role addresses in one pass.',
      cardTitle: 'CHECK THE ADDRESS + DOMAIN', cardSub: 'Syntax, domain mail records and common disposable providers.',
      toolTitle: 'Email verifier', searchLabel: 'PASTE AN ADDRESS COLUMN',
      searchValue: query || 'Valid  ·  Risky  ·  Will not work',
      actionOne: 'Paste the email column.', actionTwo: 'Review the reason and suggested correction.',
      detail: 'DNS checks do not guarantee mailbox delivery.',
      journey: 'PASTE  →  CHECK  →  EXPORT', ctaTitle: 'Download the verification results.',
      resultLabel: 'ADDRESSES CHECKED', result: output, ctaSub: 'Free report and CSV. No signup.', path,
    };
  }

  if (/government contracts|federal awards|tool-government/.test(topic)) {
    return {
      label: 'CONTRACT AWARDS', hook: input.hook || 'Which suppliers just won public contracts?',
      hookSub: 'Filter federal awards by agency, supplier and date.',
      cardTitle: 'START WITH A RECENT AWARD', cardSub: 'Search buyers, vendors, sectors and contract values.',
      toolTitle: 'Government contracts', searchLabel: 'FILTER AWARD RECORDS', searchValue: query || 'Agency  ·  Supplier  ·  Award date',
      actionOne: 'Choose an agency or category.', actionTwo: 'Open the source award for context.',
      detail: 'A past award is a research signal, not proof of current demand.',
      journey: 'FILTER  →  VERIFY  →  EXPORT', ctaTitle: 'Download the contract records.',
      resultLabel: 'AWARDS IN THIS SEARCH', result: output, ctaSub: 'Free data and CSV. No signup.', path,
    };
  }

  if (/startup funding|funding signals|tool-funding/.test(topic)) {
    return {
      label: 'FUNDING SIGNALS', hook: input.hook || 'Which startups just announced a funding event?',
      hookSub: 'Find recent funding coverage and trace it to the original announcement.',
      cardTitle: 'FOLLOW THE SOURCE, NOT THE RUMOR', cardSub: 'Review the company, event date and source link.',
      toolTitle: 'Startup funding signals', searchLabel: 'FILTER RECENT COVERAGE', searchValue: query || 'Company  ·  Round  ·  Announcement date',
      actionOne: 'Search by company or event.', actionTwo: 'Open the cited announcement before outreach.',
      detail: 'News mentions can be incomplete or unconfirmed.',
      journey: 'SEARCH  →  CHECK  →  REVIEW', ctaTitle: 'Download the funding signals.',
      resultLabel: 'SIGNALS IN THIS SEARCH', result: output, ctaSub: 'Free report and CSV. No signup.', path,
    };
  }

  if (/gleif|corporate ownership|ownership|tool-gleif|tool-ownership/.test(topic)) {
    return {
      label: 'OWNERSHIP LOOKUP', hook: input.hook || 'Who is the parent company behind this business?',
      hookSub: 'Search legal entity identifiers and reported accounting parents.',
      cardTitle: 'TRACE THE REPORTED PARENT', cardSub: 'Compare the direct and ultimate parent fields.',
      toolTitle: 'GLEIF company search', searchLabel: 'SEARCH ENTITY RECORDS', searchValue: query || 'Legal name  ·  LEI  ·  Parent',
      actionOne: 'Find the company or LEI.', actionTwo: 'Check the source entity record.',
      detail: 'Accounting-parent data does not equal a full beneficial-ownership map.',
      journey: 'SEARCH  →  TRACE  →  VERIFY', ctaTitle: 'Download the ownership results.',
      resultLabel: 'ENTITY RECORDS FOUND', result: output, ctaSub: 'Free data and CSV. No signup.', path,
    };
  }

  if (/funding|enrichment|cross-dataset|company matching|tool-enrichment|tool-matching/.test(topic)) {
    return {
      label: 'COMPANY DATA', hook: input.hook || 'Can you match these companies across your data sources?',
      hookSub: 'Join records on a consistent company or domain key.',
      cardTitle: 'FIND THE RECORDS THAT LINE UP', cardSub: 'Review matched fields alongside the original values.',
      toolTitle: safe(title, 60), searchLabel: 'UPLOAD + MATCH', searchValue: query || 'Company  ·  Domain  ·  Reference fields',
      actionOne: 'Load the company list and reference file.', actionTwo: 'Review the match key and appended fields.',
      detail: 'Check ambiguous matches before importing them.',
      journey: 'MATCH  →  REVIEW  →  EXPORT', ctaTitle: 'Download the matched company file.',
      resultLabel: 'MATCHES IN THIS RUN', result: output, ctaSub: 'Free tool and CSV. No signup.', path,
    };
  }

  if (/normaliz|crm import|json.*converter|tool-conversion|tool-normalize|tool-crm/.test(topic)) {
    const normalize = /normaliz/.test(topic);
    const crm = /crm/.test(topic);
    return {
      label: crm ? 'CRM CLEANUP' : normalize ? 'COMPANY NAME CLEANUP' : 'DATA CONVERTER',
      hook: input.hook || (crm ? 'Will this file import cleanly into your CRM?' : normalize ? 'Are these company names actually the same business?' : 'Need to turn a data export into a usable file?'),
      hookSub: crm ? 'Map your columns and format rows for a cleaner import.' : normalize ? 'Standardize common suffixes and spelling variations.' : 'Convert structured data between CSV, JSON and JSONL.',
      cardTitle: crm ? 'FIX THE COLUMNS BEFORE IMPORT' : normalize ? 'COMPARE CLEANED COMPANY NAMES' : 'CONVERT THE FILE IN YOUR BROWSER',
      cardSub: crm ? 'Check required fields and preview the target format.' : normalize ? 'Keep the original beside the normalized value.' : 'Choose the input and output formats you need.',
      toolTitle: safe(title, 60), searchLabel: 'YOUR SOURCE FILE', searchValue: query || 'Upload  ·  Map  ·  Review',
      actionOne: crm ? 'Match source fields to CRM columns.' : normalize ? 'Review the proposed normalized name.' : 'Choose the file and output type.',
      actionTwo: 'Check the preview before downloading.',
      detail: 'Your file stays in this browser.', journey: 'UPLOAD  →  REVIEW  →  EXPORT',
      ctaTitle: crm ? 'Download the CRM-ready file.' : normalize ? 'Export the cleaned company names.' : 'Download the converted file.',
      resultLabel: 'ROWS READY', result: output, ctaSub: 'Free browser tool. No signup.', path,
    };
  }

  if (/domain.*dns|dns.*intelligence|tool-dns/.test(topic)) {
    return {
      label: 'DOMAIN INTELLIGENCE', hook: input.hook || 'What is happening behind this domain?',
      hookSub: 'Review DNS records, certificate clues and related hosts.',
      cardTitle: 'CHECK THE DOMAIN FOOTPRINT', cardSub: 'See the records and observations tied to a hostname.',
      toolTitle: 'Domain & DNS intelligence', searchLabel: 'SEARCH A DOMAIN', searchValue: query || 'Domain  ·  DNS  ·  Certificates',
      actionOne: 'Enter the domain or keyword.', actionTwo: 'Check the related records and timestamps.',
      detail: 'Indexed records are clues; confirm critical changes at the source.',
      journey: 'LOOK UP  →  CHECK  →  EXPORT', ctaTitle: 'Download the domain results.',
      resultLabel: 'DOMAIN RECORDS', result: output, ctaSub: 'Free report and CSV. No signup.', path,
    };
  }

  if (/opportunit|freshness|tool-opportunities|tool-freshness/.test(topic)) {
    return {
      label: /freshness/.test(topic) ? 'DATA FRESHNESS' : 'OPPORTUNITY RESEARCH',
      hook: input.hook || (/freshness/.test(topic) ? 'Is this dataset still current enough to use?' : 'Which companies match the signals you care about?'),
      hookSub: /freshness/.test(topic) ? 'Compare source update times and record coverage.' : 'Combine company, technology and event signals in one view.',
      cardTitle: /freshness/.test(topic) ? 'CHECK THE LAST UPDATE' : 'BRING YOUR SIGNALS TOGETHER',
      cardSub: /freshness/.test(topic) ? 'See which files may need a refresh.' : 'Filter the companies that fit your next campaign.',
      toolTitle: safe(title, 60), searchLabel: 'FILTER THE RESULTS', searchValue: query || 'Source  ·  Date  ·  Company',
      actionOne: 'Choose a dataset or company segment.', actionTwo: 'Open the source date and supporting fields.',
      detail: 'Use recorded signals as a starting point for verification.',
      journey: 'FILTER  →  VERIFY  →  EXPORT', ctaTitle: 'Download your reviewed results.',
      resultLabel: 'RECORDS IN THIS VIEW', result: output, ctaSub: 'Free data and CSV. No signup.', path,
    };
  }

  if (/business data studio|prepare and compare business datasets/.test(topic)) {
    return {
      label: 'DATA WORKFLOW', hook: input.hook || 'Need to compare business files without another spreadsheet cleanup?',
      hookSub: 'Filter, join and prepare company records in your browser.',
      cardTitle: 'START WITH THE FILES YOU HAVE', cardSub: 'Keep source values visible while you clean and compare.',
      toolTitle: 'Business data studio', searchLabel: 'LOAD YOUR DATA', searchValue: query || 'CSV  ·  Join  ·  Filter  ·  Export',
      actionOne: 'Choose the files and match fields.', actionTwo: 'Review the rows before downloading.',
      detail: 'Files stay in this browser.', journey: 'LOAD  →  CLEAN  →  EXPORT',
      ctaTitle: 'Download the prepared dataset.', resultLabel: 'ROWS READY', result: output,
      ctaSub: 'Free browser tool. No signup.', path,
    };
  }

  if (/vertical.*clip|short-form clip|tool-vertical-clip/.test(topic)) {
    return {
      label: 'VERTICAL VIDEO TOOL', hook: input.hook || 'Have a long video that needs a clean vertical cut?',
      hookSub: 'Trim the source, reframe it and add a short caption.',
      cardTitle: 'MAKE THE CLIP FIT THE FEED', cardSub: 'Choose a segment and preview the 9:16 framing.',
      toolTitle: 'Vertical Video Clip Maker', searchLabel: 'YOUR EDIT SETTINGS', searchValue: query || 'Start  ·  End  ·  Caption',
      actionOne: 'Set the in and out points.', actionTwo: 'Check the crop before exporting.',
      detail: 'The clip is rendered locally in your browser.',
      journey: 'TRIM  →  FRAME  →  EXPORT', ctaTitle: 'Download the vertical clip.',
      resultLabel: 'CLIP READY', result: output, ctaSub: 'Free browser tool. No signup.', path,
    };
  }

  if (/powerpoint|proposal deck|editable slides|tool-powerpoint-builder/.test(topic)) {
    return {
      label: 'EDITABLE PRESENTATION', hook: input.hook || 'Need a polished proposal without rebuilding slides from scratch?',
      hookSub: 'Turn a short brief into an editable, branded presentation.',
      cardTitle: 'START WITH THE CLIENT BRIEF', cardSub: 'Choose a deck type and add the details that matter.',
      toolTitle: 'Editable PowerPoint Builder', searchLabel: 'YOUR BRIEF', searchValue: query || 'Audience  ·  Problem  ·  Offer',
      actionOne: 'Enter the client context.', actionTwo: 'Download the editable PowerPoint deck.',
      detail: 'Review every slide and claim before sharing.',
      journey: 'BRIEF  →  BUILD  →  EDIT', ctaTitle: 'Get the editable presentation.',
      resultLabel: 'PRESENTATION READY', result: output, ctaSub: 'Free browser tool. No signup.', path,
    };
  }

  if (/company search|domain finder|registered names|domain search/.test(topic)) {
    const term = query || 'dental  ·  roofing  ·  clinic';
    return {
      label: 'DOMAIN SEARCH', hook: input.hook || `Looking for domains containing “${term}”?`,
      hookSub: 'Search registered names and see certificate and first-seen details.',
      cardTitle: 'FIND THE DOMAIN NAMES', cardSub: 'Filter by keyword and top-level domain.',
      toolTitle: 'Domain finder', searchLabel: 'SEARCH THE INDEX', searchValue: term,
      actionOne: `Search for ${term}.`, actionTwo: 'Review the TLD, certificate and first-seen date.',
      detail: 'A registered domain is not proof of an operating business.',
      journey: 'SEARCH  →  REVIEW  →  EXPORT', ctaTitle: 'Download all matching domains.',
      resultLabel: 'REGISTERED NAMES FOUND', result: output, ctaSub: 'Full CSV. Free. No signup.', path,
    };
  }

  if (/contract wins|contract award/.test(topic)) {
    return {
      label: 'CONTRACT SIGNALS', hook: input.hook || 'Which companies just won a contract?',
      hookSub: 'Find reported awards by contractor, client, sector and value.',
      cardTitle: 'START WITH A RECENT WIN', cardSub: 'See the source sentence and link beside the award.',
      toolTitle: 'Contract wins', searchLabel: 'SEARCH THE CONTRACT DATA', searchValue: query || 'Contractor  ·  Client  ·  Value',
      actionOne: 'Filter by company or sector.', actionTwo: 'Open the source before acting on the signal.',
      detail: 'Award values are present only when the source reports them.',
      journey: 'FILTER  →  VERIFY  →  EXPORT', ctaTitle: 'Download the contract matches.',
      resultLabel: 'CONTRACT RECORDS', result: output, ctaSub: 'Free CSV and report. No signup.', path,
    };
  }

  if (/hiring|job openings/.test(topic)) {
    return {
      label: 'HIRING SIGNALS', hook: input.hook || 'Who is hiring—and which teams are growing?',
      hookSub: 'Compare open, added and closed roles week by week.',
      cardTitle: 'FOLLOW THE CHANGE, NOT JUST THE JOB POST', cardSub: 'Filter by week, department, salary and remote share.',
      toolTitle: 'Hiring pulse', searchLabel: 'CHOOSE A WEEK', searchValue: query || 'Company  ·  Department  ·  New roles',
      actionOne: 'Pick the reporting week.', actionTwo: 'Review roles added and closed.',
      detail: 'Hiring is a research signal, not proof of budget.',
      journey: 'FILTER  →  COMPARE  →  EXPORT', ctaTitle: 'Download the hiring list.',
      resultLabel: 'COMPANIES IN THIS VIEW', result: output, ctaSub: 'Free data and CSV. No signup.', path,
    };
  }

  if (/new compan|registration/.test(topic)) {
    return {
      label: 'NEW COMPANY DATA', hook: input.hook || 'Want the newest businesses from official registers?',
      hookSub: 'Filter recent filings by country and trade.',
      cardTitle: 'START WITH THE FILING WEEK', cardSub: 'Legal name, trade code and register link on each row.',
      toolTitle: 'New companies', searchLabel: 'CHOOSE COUNTRY + TRADE', searchValue: query || 'Country  ·  Trade  ·  Filed date',
      actionOne: 'Pick a country or trade code.', actionTwo: 'Open the official register entry.',
      detail: 'A registration is not proof of a website, staff or budget.',
      journey: 'FILTER  →  VERIFY  →  EXPORT', ctaTitle: 'Download the latest company list.',
      resultLabel: 'REGISTERED BUSINESSES', result: output, ctaSub: 'Free CSV. No signup.', path,
    };
  }

  const shortTitle = safe(title.replace(/\s+(report|estimate)$/i, ''), 54);
  const description = safe(input.description ?? '', 118);
  const generatedHook = input.hook || (/\?/.test(shortTitle) ? shortTitle :
    description ? `Need to ${description.charAt(0).toLowerCase()}${description.slice(1).replace(/[.!?].*$/, '')}?` :
      `What can you learn from ${shortTitle.toLowerCase()}?`);
  return {
    label: type === 'tool' ? 'FREE TOOL' : 'RESULT REPORT',
    hook: generatedHook,
    hookSub: description || 'Turn the source data into a clear result you can review.',
    cardTitle: 'START WITH THE QUESTION THAT MATTERS',
    cardSub: description || `See what the ${shortTitle} shows and what to check next.`,
    toolTitle: shortTitle, searchLabel: 'FILTER OR ENTER YOUR DATA',
    searchValue: query || inputs.join('  ·  ') || 'Search  ·  Compare  ·  Review',
    actionOne: 'Use the source or numbers you already have.', actionTwo: 'Review the evidence behind the result.',
    detail: 'Check the source and assumptions before you act.',
    journey: 'SEARCH  →  REVIEW  →  EXPORT', ctaTitle: `Download your ${shortTitle.toLowerCase()} results.`,
    resultLabel: input.resultLabel || 'YOUR RESULT', result: output,
    ctaSub: 'Free report and download. No signup.', path,
  };
}

export function buildPromoStory(title: string, finding: string, input: PromoStoryInput = {}): PromoStory {
  const story = makeDefault(title, finding, input);
  const preset = input.id ? RESOURCE[input.id.toLowerCase()] : undefined;
  if (preset && input.kind === 'resource') {
    // Keep the factual result from the live resource record while taking its script from the editorial template.
    return { ...story, kind: 'resource', result: safe(finding, 116) || story.result, path: input.path ?? preset.path ?? `#${input.id}` };
  }
  return {
    ...story,
    kind: input.kind ?? story.kind ?? 'report',
    label: input.kind === 'resource' ? 'FREE RESOURCE' : story.label,
    hook: input.hook ? safe(input.hook, 102) : story.hook,
    searchValue: input.query ? safe(input.query, 90) : story.searchValue,
    resultLabel: input.resultLabel || story.resultLabel,
    result: safe(finding, 116) || story.result,
    path: input.path ?? story.path,
  };
}
