export type ToolKind =
  | 'invoice'
  | 'site-order'
  | 'lead-list'
  | 'email-check'
  | 'pilot-tools'
  | 'landing-page-check'
  | 'owner-economics'
  | 'lead-magnet'
  | 'domains'
  | 'tech-filter'
  | 'overture-leads'
  | 'hiring'
  | 'new-companies'
  | 'contracts'
  | 'business-data'
  | 'business-intelligence'
  | 'outbound-app';

export interface ToolDef {
  id: string;
  name: string;
  blurb: string;
  kind: ToolKind;
  title: string;
  intro: string;
  accepts?: string;
  outputs: string[];
  /** What the reader should look for, shown as a hint on the page. */
  hint?: string;
}

export const TOOLS: ToolDef[] = [
  {
    id: 'tool-landing-page-check',
    name: 'Landing Page Check',
    title: 'Landing Page Check',
    kind: 'landing-page-check',
    blurb: 'Find the mobile speed and accessibility fixes to tackle first from a Lighthouse JSON report.',
    intro: 'Read a Lighthouse report in your browser and prioritize fixes.',
    outputs: ['Prioritized fixes', 'Report CSV', 'Printable report'],
  },
  {"id": "tool-price-stock", "name": "Price & Stock Snapshot Compare", "title": "Price & Stock Snapshot Compare", "kind": "pilot-tools", "blurb": "Extract saved product offers and compare snapshots for price drops and sellouts.", "intro": "Extract saved product offers and compare snapshots for price drops and sellouts.", "outputs": ["Product snapshot CSV", "Price and stock change CSV"]},
  {"id": "tool-seo-scorecard", "name": "SEO Keyword Scorecard", "title": "SEO Keyword Scorecard", "kind": "pilot-tools", "blurb": "Compare up to 30 keywords from two search performance exports.", "intro": "Compare up to 30 keywords from two search performance exports.", "outputs": ["Keyword scorecard CSV"]},
  {"id": "tool-vertical-clip", "name": "Vertical Video Clip Maker", "title": "Vertical Video Clip Maker", "kind": "pilot-tools", "blurb": "Trim and reframe a local video as a vertical clip with an optional caption.", "intro": "Trim and reframe a local video as a vertical clip with an optional caption.", "outputs": ["Vertical video clip"]},
  {"id": "tool-powerpoint-builder", "name": "Editable PowerPoint Builder", "title": "Editable PowerPoint Builder", "kind": "pilot-tools", "blurb": "Generate an editable proposal or brand report from a brief.", "intro": "Generate an editable proposal or brand report from a brief.", "outputs": ["Editable PowerPoint deck"]},
  {"id": "tool-am-i-profitable", "name": "Am I Profitable?", "kind": "owner-economics", "title": "Am I profitable?", "blurb": "Calculate profit, margins, markup, break-even units, and ROI.", "intro": "Check the profitability of one product or service for a period.", "outputs": ["Profit and margins", "Break-even units", "Return on investment"]},
  {"id": "tool-crew-size", "name": "Crew Size Calculator", "kind": "owner-economics", "title": "Will adding another person help us finish sooner?", "blurb": "Compare crew finish dates and labor costs, and calculate jobs to cover overhead.", "intro": "Compare crew sizes with time for onboarding and coordination.", "outputs": ["Crew comparison", "Jobs to cover overhead"]},
  {"id": "tool-job-priority", "name": "Job Priority Calculator", "kind": "owner-economics", "title": "Which jobs should you take first?", "blurb": "Rank jobs by contribution per constrained hour.", "intro": "Compare jobs or appointments using the same time constraint.", "outputs": ["One-page job priority worksheet", "Ranking CSV"]},
  {"id": "tool-product-ad-limits", "name": "Product Advertising Limits", "kind": "owner-economics", "title": "Which products can you afford to advertise?", "blurb": "Calculate break-even ROAS and acquisition limits per product.", "intro": "Upload a product or order-line CSV to calculate break-even ROAS and the maximum acquisition cost per product. The file stays in your browser.", "outputs": ["Product advertising limits CSV"]},
  {"id": "tool-missed-lead-calculator", "name": "Missed Lead Calculator", "kind": "owner-economics", "title": "How many extra bookings would cover better follow-up?", "blurb": "Calculate the bookings needed to cover better follow-up.", "intro": "Estimate the value of missed inquiries and how many extra jobs or appointments would cover the monthly cost of better follow-up.", "outputs": ["Missed lead estimate CSV"]},
  {"id": "tool-brand-lookalikes", "name": "Brand Protection Report", "kind": "lead-magnet", "title": "Find domains that resemble your store", "blurb": "Search indexed domains for your brand, exclude domains you own, and export the evidence.", "intro": "Search indexed domains for your brand, exclude domains you own, and export the evidence.", "outputs": ["Full lookalike CSV"]},
  {"id": "tool-lookalike-comparison", "name": "New Lookalike Comparison", "kind": "lead-magnet", "title": "See which lookalikes appeared since your last scan", "blurb": "Compare two scan exports locally and download the newly found domains.", "intro": "Compare two scan exports locally and download the newly found domains.", "outputs": ["New domains CSV"]},
  {"id": "tool-fake-shop-warnings", "name": "Fake Shop Warning List Check", "kind": "lead-magnet", "title": "Check lookalikes against a fake shop warning list", "blurb": "Compare your candidate domains with a warning-list CSV and see exact matches with their source and date.", "intro": "Compare your candidate domains with a warning-list CSV and see exact matches with their source and date.", "outputs": ["Warning matches CSV"]},
  {"id": "tool-campaign-tagging", "name": "Fix My Campaign URLs", "kind": "lead-magnet", "title": "Fix your campaign URLs", "blurb": "Build tagged links and QR codes or audit UTM tags in bulk.", "intro": "Create a campaign link or check existing URLs for missing, inconsistent, repeated, or duplicate UTM tags.", "outputs": ["UTM link", "QR PNG", "Cleanup CSV"]},
  {"id":"tool-gleif","name":"GLEIF company search","blurb":"Search legal names and LEIs; inspect reported parent relationships.","kind":"business-intelligence","title":"GLEIF company search","intro":"Search legal names and LEIs; inspect reported parent relationships.","outputs":["Preview and downloadable results"]},
  {"id":"tool-ownership","name":"Corporate ownership","blurb":"Look up direct and ultimate accounting-consolidating parents by LEI.","kind":"business-intelligence","title":"Corporate ownership","intro":"Look up direct and ultimate accounting-consolidating parents by LEI.","outputs":["Preview and downloadable results"]},
  {"id":"tool-government","name":"Government contracts","blurb":"Search US federal contract awards by keyword and dates.","kind":"business-intelligence","title":"Government contracts","intro":"Search US federal contract awards by keyword and dates.","outputs":["Preview and downloadable results"]},
  {"id":"tool-funding","name":"Startup funding signals","blurb":"Search recent funding-related news; verify against original announcements.","kind":"business-intelligence","title":"Startup funding signals","intro":"Search recent funding-related news; verify against original announcements.","outputs":["Preview and downloadable results"]},
  {"id":"tool-enrichment","name":"Bulk company enrichment","blurb":"Match your list against a reference CSV and append company fields.","kind":"business-intelligence","title":"Bulk company enrichment","intro":"Match your list against a reference CSV and append company fields.","outputs":["Preview and downloadable results"]},
  {"id":"tool-conversion","name":"JSON / JSONL converter","blurb":"Convert JSON object arrays or JSONL to CSV and CSV to JSON or JSONL.","kind":"business-intelligence","title":"JSON / JSONL converter","intro":"Convert JSON object arrays or JSONL to CSV and CSV to JSON or JSONL.","outputs":["Preview and downloadable results"]},
  {"id":"tool-normalize","name":"Company name normalization","blurb":"Generate normalized company matching keys while preserving original names.","kind":"business-intelligence","title":"Company name normalization","intro":"Generate normalized company matching keys while preserving original names.","outputs":["Preview and downloadable results"]},
  {"id":"tool-crm","name":"CRM import formatter","blurb":"Map source columns to a generic CRM company import schema.","kind":"business-intelligence","title":"CRM import formatter","intro":"Map source columns to a generic CRM company import schema.","outputs":["Preview and downloadable results"]},
  {"id":"tool-dns","name":"Domain & DNS intelligence","blurb":"Inspect public DNS records and email authentication.","kind":"business-intelligence","title":"Domain & DNS intelligence","intro":"Inspect public DNS records and email authentication.","outputs":["Preview and downloadable results"]},
  {"id":"tool-opportunities","name":"Business opportunity dashboard","blurb":"Filter and rank dated business signals from an uploaded CSV.","kind":"business-intelligence","title":"Business opportunity dashboard","intro":"Filter and rank dated business signals from an uploaded CSV.","outputs":["Preview and downloadable results"]},
  {"id":"tool-freshness","name":"Dataset freshness monitor","blurb":"Check public GitHub and Hugging Face repository metadata on demand.","kind":"business-intelligence","title":"Dataset freshness monitor","intro":"Check public GitHub and Hugging Face repository metadata on demand.","outputs":["Preview and downloadable results"]},
  {"id":"tool-matching","name":"Cross-dataset company matching","blurb":"Match two CSVs on normalized company names, allow one close spelling, and flag ambiguous matches.","kind":"business-intelligence","title":"Cross-dataset company matching","intro":"Match two CSVs on normalized company names, allow one close spelling, and flag ambiguous matches.","outputs":["Preview and downloadable results"]},
  {
  "id": "tool-business-data",
  "name": "Business data studio",
  "blurb": "Clean, compare, join and profile CSV files",
  "kind": "business-data",
  "title": "Prepare and compare business datasets",
  "intro": "Work with CSV files in your browser. Deduplicate, exclude, compare, merge, join, profile or extract website hostnames. No uploads or account.",
  "outputs": [
    "Clean CSV",
    "Snapshot changes",
    "Unique hostnames",
    "Joined and merged data",
    "Column quality report"
  ]
},
  {
    id: 'tool-invoice',
    name: 'Invoice to CSV',
    blurb: 'Photo or PDF in, line items out',
    kind: 'invoice',
    title: 'Turn an invoice or receipt into a spreadsheet',
    intro:
      'Photograph the paper or upload the PDF. The lines come back as a table you can correct by hand and download as CSV. It runs in this tab, so nothing is uploaded and there is no account.',
    accepts: 'JPG, PNG, WebP or PDF up to 15 MB',
    outputs: [
      'One row per line item, with the columns found on the page',
      'Supplier, invoice number, dates and totals where they line up',
      'An editable table, then a CSV that opens in Excel or Sheets',
    ],
    hint: 'Straight photo, whole page in frame, 300 dpi scan if you have one.',
  },
  {
    id: 'tool-site-order',
    name: 'Site orders & plans',
    blurb: 'Handwritten orders and marked-up drawings',
    kind: 'site-order',
    title: 'Turn a site order or marked-up plan into a list',
    intro:
      'Orders, variations and site instructions arrive as scans, photos of paper, or a printed plan with pen on it. Upload the page and get the items and notes as rows you can edit and export. Everything stays in this tab.',
    accepts: 'JPG, PNG, WebP or PDF up to 15 MB',
    outputs: [
      'One row per ordered item or written instruction',
      'Margin notes, dimensions and callouts kept as text',
      'Delivery details and quantities where they are legible',
    ],
    hint: 'Printed text reads well. Handwriting is read as a best guess, so check it.',
  },
  {
    id: 'tool-lead-list',
    name: 'Lead list cleaner',
    blurb: 'Dedupe, drop junk and free mailboxes',
    kind: 'lead-list',
    title: 'Clean a lead list before you pay to contact it',
    intro:
      'Paste emails or domains, one per line or straight out of a spreadsheet. The list is deduped, malformed addresses are flagged, placeholder and dead-looking domains are dropped, and consumer mailboxes are marked so you can decide. The same rules Lead Studio uses, running in your browser.',
    outputs: [
      'Keep, duplicate, junk domain, not an email or free mailbox on every row',
      'Counts by reason, so you can see what the list really costs',
      'A clean CSV with only the rows you keep',
    ],
    hint: 'One email or domain per line, or paste whole CSV rows.',
  },
  {
    id: 'tool-email-check',
    name: 'Email verifier',
    blurb: 'Typos, dead domains and role addresses',
    kind: 'email-check',
    title: 'Find the addresses that cannot receive mail',
    intro:
      'Paste a column of addresses. Each one is checked for a real shape, placeholder text, a typo in the domain, a disposable provider and a role mailbox like info@. Then the name servers are asked, straight from this tab, whether the domain has a mail server at all.',
    outputs: [
      'Valid, risky or will-not-work on every address, with the reason',
      'A suggested correction for the common domain typos',
      'The mail server behind each domain, or the fact that there is none',
    ],
    hint: 'Turn the name-server check off if you only want the free instant pass.',
  },
  {
    id: 'tool-domains',
    name: 'Domain finder',
    blurb: '381M registered names by keyword',
    kind: 'domains',
    title: 'Find companies by the word in their domain',
    intro:
      'Type a word that would sit inside a company domain — dental, roofing, clinic, solar — and see the registered names that contain it, who issued the certificate and when the name was first seen. 381 million domains, read straight from zone files and certificate logs, with no account.',
    outputs: [
      'Every registered domain that contains the word, with its TLD',
      'The certificate issuer and expiry, so you know the site is live',
      'A "new" mark on names first seen in the last 30 days',
      'A CSV of what you see, ready for a spreadsheet',
    ],
    hint: 'Three letters or more. Pick a TLD to cut the noise.',
  },
  {
    id: 'tool-tech-filter',
    name: 'Technology filter',
    blurb: '33.4M business sites by the software they run',
    kind: 'tech-filter',
    title: 'Find the businesses that run a technology',
    intro:
      'Type a technology — Shopify, Klaviyo, WordPress, HubSpot — and see how many of 33,374,164 business websites list it, a preview of the companies with their category, country and emails, and a CSV of the rows. The search runs from this tab against the public index, with no key and no account.',
    outputs: [
      'How many rows the index returns for the technology',
      'Host, company, category, country and emails on every preview row',
      'The full technology list on each row, so you can check the match',
      'A CSV of the rows that list it in their stack',
    ],
    hint: 'The index searches every column, so a few rows can match on the company name. The stack switch keeps them out of the CSV.',
  },
  {
    id: 'tool-overture-leads',
    name: 'Overture lead list',
    blurb: '90M places by country and business type',
    kind: 'overture-leads',
    title: 'Build a business lead list from Overture Maps',
    intro:
      'Overture publishes the whole world map every month as parquet files, free and with no key. Places is a finished B2B list: 90,295,748 places in the 2026-11-18.0 release across 258 countries and territories, each with a name, category, address, coordinates and confidence. 73.5 million of them carry a phone number (81%), 49.0 million carry a website (54%), 31.3 million carry an email (35%) and 62.8 million list social profiles. Overture\u2019s own docs still quote 88 million; the release index counts 90,295,748. No seats, no credits, no per-record pricing, and no cap on how many rows you keep.',
    outputs: [
      'Every matching business with its name, category and full address',
      'Phone, website, email and social profile where Overture has them',
      'Latitude, longitude and the confidence score on every row',
      'A CSV of every row the scan found, ready for a spreadsheet or CRM',
    ],
    hint: 'Business types are matched against Overture\u2019s English taxonomy: restaurant, dentist, hotel, automotive_repair.',
  },
  {
    id: 'tool-hiring',
    name: 'Hiring pulse',
    blurb: '359 tech employers, week by week',
    kind: 'hiring',
    title: 'See which companies are hiring, and for what',
    intro:
      'A fixed panel of 359 companies on Greenhouse and Lever, read every Tuesday: open roles, roles added and closed, remote share, published salary, the departments they are hiring into and the technologies the ads ask for. Pick a week, filter by department, export the rows. The file is read in this tab, with no account.',
    outputs: [
      'Every company in the week with open, added and closed roles',
      'Remote share and the median salary, where the ads publish one',
      'The departments each company is hiring into',
      'A CSV of whatever you filter to',
    ],
    hint: 'A jump in open roles is a reason to look, not proof of budget.',
  },
  {
    id: 'tool-new-companies',
    name: 'New companies',
    blurb: "Registers' newest filings, ready to export",
    kind: 'new-companies',
    title: 'The businesses registered in the newest filing week',
    intro:
      'Norway, Finland, France and Estonia publish their new company registrations. Each row carries the legal name, trade code, legal form, registered address and a link to the official record. Filter by country or trade, then export. Nothing is uploaded and there is no account.',
    outputs: [
      'Newly registered companies with address and trade',
      'A link to the official register entry on every row',
      'Country and register counts, so you know the coverage',
      'A CSV of the rows you keep',
    ],
    hint: 'A new registration is a company on paper: no site, no staff, no budget yet.',
  },
  {
    id: 'tool-contract-wins',
    name: 'Contract wins',
    blurb: '22,576 awarded contracts, searchable',
    kind: 'contracts',
    title: 'Find the companies that just won a contract',
    intro:
      'Each row is a contract win or order reported in the business press between 2019 and mid 2026: contractor, client, value, sector and the sentence the win came from. Search by contractor, client or sector, set a floor on the value and export. The sample is read in this tab; nothing is uploaded.',
    outputs: [
      'Contractor, client and the contract value in dollars',
      'Sector, country and the date of the win',
      'The news sentence and a link, so you can check the claim',
      'A CSV of the rows you filter to',
    ],
    hint: 'Values are only present on about a quarter of the rows.',
  },
  {
    id: 'tool-lead-studio',
    name: 'Lead Studio Lite',
    blurb: 'Local-first outbound desk: 25M contacts, multi-mailbox sending, unified inbox',
    kind: 'outbound-app',
    title: 'Your own outbound desk, on your computer',
    intro:
      'Lead Studio Lite is a free Windows app that runs the whole outbound loop — sourcing, enrichment, sequencing, sending and answering — on data you own. Start from 25.2M contacts, verify every address, send multi-step sequences from as many mailboxes as you own, and read every reply in one unified inbox. No account, no subscription, no cloud — your list never leaves your computer.',
    outputs: [
      'Free Python source download',
      'Built-in contact verification',
      'Multi-mailbox email sequences',
      'Unified reply inbox',
    ],
    hint: 'Requires Python 3.9+ to run. Windows only.',
  },
];

export const getTool = (id: string): ToolDef | undefined => TOOLS.find((t) => t.id === id);

const TOOL_PATHS: Record<string, string> = {
  'tool-missed-lead-calculator': '/tools/missed-lead-follow-up-calculator/',
};

const normalizedPath = (path: string) => (path.endsWith('/') ? path : path + '/');

export const toolPath = (id: string): string => TOOL_PATHS[id] ?? '/#' + id;

export const toolIdFromPath = (path: string): string | null =>
  Object.entries(TOOL_PATHS).find(([, target]) => normalizedPath(path) === target)?.[0] ?? null;
