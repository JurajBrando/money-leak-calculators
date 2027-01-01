export interface ResourceLink {
  label: string;
  href: string;
  note: string;
}

export interface ResourceCommand {
  label: string;
  note: string;
  code: string;
}

export interface ResourceDef {
  id: string;
  name: string;
  blurb: string;
  title: string;
  intro: string;
  facts: { label: string; value: string }[];
  links: ResourceLink[];
  datasets?: { label: string; note: string }[];
  datasetsTitle?: string;
  uses?: string[];
  usesTitle?: string;
  commandsTitle?: string;
  panel?: 'overture' | 'dnsniffer' | 'ads' | 'wdc';
  commands?: ResourceCommand[];
  caution?: string;
  note?: string;
}

export const RESOURCES: ResourceDef[] = [
  {"id":"res-sec-form-d","name":"SEC Form D offerings","blurb":"US exempt offering filings","title":"Research private capital raising filings","intro":"Quarterly structured Form D notices from the SEC. Filings are not proof that a funding round closed or that the issuer is a startup.","facts":[{"label":"Refresh","value":"Quarterly bulk files; filings throughout the year"},{"label":"Format","value":"ZIP / tab-separated data"}],"links":[{"label":"Download Form D data","href":"https://www.sec.gov/data-research/sec-markets-data/form-d-data-sets","note":"Official quarterly files."},{"label":"Search EDGAR","href":"https://www.sec.gov/edgar/search/","note":"Search recent filings and verify the underlying record."},{"label":"Open the Form D catalog on Data.gov","href":"https://catalog.data.gov/dataset/form-d-data-sets","note":"Alternate index of quarterly SEC download links."},{"label":"Browse a third-party Form D CSV export","href":"https://huggingface.co/datasets/weio-ops/sec-form-d","note":"Community-processed SEC data. Check its dates and methodology before use."}]},
  {
  "id": "res-alltheplaces",
  "name": "AllThePlaces",
  "blurb": "Business locations collected from brand store locators; useful for franchise and retail research.",
  "title": "AllThePlaces — open business data",
  "intro": "Business locations collected from brand store locators; useful for franchise and retail research.",
  "facts": [
    {
      "label": "Refresh",
      "value": "Weekly target"
    },
    {
      "label": "Reuse",
      "value": "CC0 for generated data"
    }
  ],
  "links": [
    {
      "label": "Open source / downloads",
      "href": "https://www.alltheplaces.xyz/",
      "note": "Use the publisher download or search interface."
    },
    {
      "label": "Documentation / upstream",
      "href": "https://github.com/alltheplaces/alltheplaces",
      "note": "Check coverage and usage terms."
    }
  ],
  "caution": "Check source timestamps, coverage and reuse terms before using data commercially. Public records do not imply permission for unsolicited outreach."
},
  {
  "id": "res-gleif",
  "name": "GLEIF legal entities",
  "blurb": "Legal entity identifiers, reference information and reported ownership relationships. Not a complete company registry.",
  "title": "GLEIF legal entities — open business data",
  "intro": "Legal entity identifiers, reference information and reported ownership relationships. Not a complete company registry.",
  "facts": [
    {
      "label": "Refresh",
      "value": "Three times daily"
    },
    {
      "label": "Reuse",
      "value": "See GLEIF LEI data terms"
    }
  ],
  "links": [
    {
      "label": "Open source / downloads",
      "href": "https://www.gleif.org/en/lei-data/gleif-golden-copy/download-the-golden-copy/",
      "note": "Use the publisher download or search interface."
    },
    {
      "label": "Documentation / upstream",
      "href": "https://www.gleif.org/en/lei-data/access-and-use-lei-data/",
      "note": "Check coverage and usage terms."
    }
  ],
  "caution": "Check source timestamps, coverage and reuse terms before using data commercially. Public records do not imply permission for unsolicited outreach."
},
  {
  "id": "res-fedspend",
  "name": "US federal contract awards",
  "blurb": "Rolling seven-day award dataset normalized from USAspending; useful for supplier research.",
  "title": "US federal contract awards — open business data",
  "intro": "Rolling seven-day award dataset normalized from USAspending; useful for supplier research.",
  "facts": [
    {
      "label": "Refresh",
      "value": "Daily, publisher-declared"
    },
    {
      "label": "Reuse",
      "value": "Check upstream data terms"
    }
  ],
  "links": [
    {
      "label": "Open source / downloads",
      "href": "https://github.com/ConorsCode/open-fedspend-data",
      "note": "Use the publisher download or search interface."
    },
    {
      "label": "Documentation / upstream",
      "href": "https://www.usaspending.gov/",
      "note": "Check coverage and usage terms."
    }
  ],
  "caution": "Check source timestamps, coverage and reuse terms before using data commercially. Public records do not imply permission for unsolicited outreach."
},
  {
  "id": "res-usaspending",
  "name": "USAspending",
  "blurb": "Official federal award and spending records; search and download filtered contract data.",
  "title": "USAspending — open business data",
  "intro": "Official federal award and spending records; search and download filtered contract data.",
  "facts": [
    {
      "label": "Refresh",
      "value": "Source-dependent"
    },
    {
      "label": "Reuse",
      "value": "See official data documentation"
    }
  ],
  "links": [
    {
      "label": "Open source / downloads",
      "href": "https://www.usaspending.gov/",
      "note": "Use the publisher download or search interface."
    },
    {
      "label": "Documentation / upstream",
      "href": "https://api.usaspending.gov/docs/endpoints",
      "note": "Check coverage and usage terms."
    }
  ],
  "caution": "Check source timestamps, coverage and reuse terms before using data commercially. Public records do not imply permission for unsolicited outreach."
},
  {
  "id": "res-edgar",
  "name": "SEC EDGAR filings",
  "blurb": "Public company filings and XBRL financial facts; useful for account research and corporate events.",
  "title": "SEC EDGAR filings — open business data",
  "intro": "Public company filings and XBRL financial facts; useful for account research and corporate events.",
  "facts": [
    {
      "label": "Refresh",
      "value": "Daily filings; bulk financial tables quarterly"
    },
    {
      "label": "Reuse",
      "value": "Public filings; review applicable reuse terms"
    }
  ],
  "links": [
    {
      "label": "Open source / downloads",
      "href": "https://www.sec.gov/search-filings/edgar-application-programming-interfaces",
      "note": "Use the publisher download or search interface."
    },
    {
      "label": "Documentation / upstream",
      "href": "https://www.sec.gov/data-research/sec-markets-data/financial-statement-data-sets",
      "note": "Check coverage and usage terms."
    },
    {
      "label": "Financial statements and notes on Data.gov",
      "href": "https://catalog.data.gov/dataset/financial-statement-and-notes-data-sets",
      "note": "Alternate index for SEC financial statements and notes ZIPs."
    }
  ],
  "caution": "Check source timestamps, coverage and reuse terms before using data commercially. Public records do not imply permission for unsolicited outreach."
},
  {
    id: 'res-overture',
    name: 'Overture Maps leads',
    blurb: '90,295,748 places, free to download',
    title: 'Build a business lead list from Overture Maps',
    intro:
      'Overture publishes the whole world map every month as parquet files, free and with no key. Places is a finished B2B list: 90,295,748 places in the 2026-11-18.0 release across 258 countries and territories, each with a name, category, address, coordinates and confidence. 73.5 million of them carry a phone number (81%), 49.0 million carry a website (54%), 31.3 million carry an email (35%) and 62.8 million list social profiles. Overture\u2019s own docs still quote 88 million; the release index counts 90,295,748. No seats, no credits, no per-record pricing, and no cap on how many rows you keep. Addresses, buildings, roads, divisions and land ship in the same release, so a lead can carry its street address, its building, its county and its drive-time area.',
    facts: [
      { label: 'Leads', value: '90,295,748 places in the 2026-11-18.0 release, recounted from every new release' },
      { label: 'Phone', value: '73.5 million places (81%)' },
      { label: 'Website', value: '49.0 million places (54%)' },
      { label: 'Email', value: '31.3 million places (35%)' },
      { label: 'Socials', value: '62.8 million places' },
      { label: 'Docs vs data', value: 'Docs say 88 million; the release index counts 90,295,748' },
      { label: 'Fields', value: 'Name, category, address, website, phone, email, socials, coordinates' },
      { label: 'Format', value: 'Parquet files, one folder per dataset' },
      { label: 'Size', value: 'About 12 GB for places, about 420 GB for all six' },
      { label: 'Licence', value: 'CDLA-Permissive-2.0 and Apache-2.0 - commercial use allowed' },
      { label: 'Cost', value: 'Free. No key, no signup, no request form' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Pull every restaurant, home-service firm or clinic in a city, with phone and website already attached.',
      'Match a CRM or inbox against the list by name, domain or coordinates to fill in the missing fields.',
      'Split a country into counties and drive-time areas before handing territories to reps.',
      'Keep the rows with a confidence score above 0.5 and a phone or website before a campaign.',
    ],
    datasetsTitle: 'What each dataset gives you',
    datasets: [
      {
        label: 'Places',
        note: 'The lead list: businesses and points of interest with name, category, address, website, phone and socials.',
      },
      {
        label: 'Addresses',
        note: 'Street addresses on their own, to fill gaps in a lead record or to find a building with no business listed.',
      },
      {
        label: 'Buildings',
        note: 'Footprint and height for each building, so a lead comes with the site it sits on.',
      },
      {
        label: 'Divisions',
        note: 'Countries, regions and counties, for splitting a list into territories.',
      },
      {
        label: 'Transportation',
        note: 'Road segments, for drive-time areas around a lead.',
      },
      {
        label: 'Land',
        note: 'Land and water, for map context and for spotting addresses that cannot exist.',
      },
    ],
    commandsTitle: 'Turn the places file into a lead list',
    commands: [
      {
        label: 'One country, straight to CSV',
        note: 'DuckDB reads the parquet in place, so nothing is downloaded first. Change SK to your country code, or replace the WHERE line with a category filter.',
        code: `LOAD httpfs;
SET s3_region='us-west-2';

COPY (
  SELECT names.primary AS company,
         basic_category AS category,
         addresses[1].freeform AS street,
         addresses[1].locality AS city,
         addresses[1].postcode AS postcode,
         phones[1] AS phone,
         websites[1] AS website,
         emails[1] AS email,
         round(bbox.xmin, 6) AS lon,
         round(bbox.ymin, 6) AS lat,
         round(confidence, 3) AS confidence
  FROM read_parquet('s3://overturemaps-us-west-2/release/2026-11-18.0/theme=places/type=place/*')
  WHERE addresses[1].country = 'SK'
    AND confidence > 0.5
) TO 'leads.csv' (FORMAT csv, HEADER);`,
      },
      {
        label: 'Only the leads you can contact',
        note: 'Websites, phones and emails are sparse. This keeps the records that carry at least one of them, which is what a cold list needs.',
        code: `LOAD httpfs;
SET s3_region='us-west-2';

COPY (
  SELECT names.primary AS company,
         basic_category AS category,
         coalesce(websites[1], '') AS website,
         coalesce(phones[1], '') AS phone,
         coalesce(emails[1], '') AS email,
         addresses[1].freeform AS street,
         addresses[1].locality AS city,
         addresses[1].postcode AS postcode
  FROM read_parquet('s3://overturemaps-us-west-2/release/2026-11-18.0/theme=places/type=place/*')
  WHERE addresses[1].country IN ('SK', 'CZ', 'AT')
    AND (websites IS NOT NULL OR phones IS NOT NULL OR emails IS NOT NULL)
) TO 'leads_contactable.csv' (FORMAT csv, HEADER);`,
      },
    ],
    caution:
      'Overture says the places data carries duplicates, some junk and patchy property coverage. Filter on confidence and on a website or phone before you mail anyone.',
    links: [
      {
        label: 'Download page and guides',
        href: 'https://docs.overturemaps.org/getting-data/',
        note: 'The official starting point: what is in a release and how to pull it.',
      },
      {
        label: 'Latest release name',
        href: 'https://stac.overturemaps.org/catalog.json',
        note: 'The index Overture keeps current. Its latest field names the release to copy.',
      },
      {
        label: 'Azure mirror',
        href: 'https://overturemapswestus2.blob.core.windows.net/release?restype=container&comp=list',
        note: 'The same release folders on Microsoft, if you would rather not use AWS.',
      },
      {
        label: 'Data repository',
        href: 'https://github.com/OvertureMaps/data',
        note: 'Layout, schema and release discovery, in one README.',
      },
    ],
    panel: 'overture',
    note: 'Free to download, no account. We are not an affiliate of Overture.',
  },
  {
    id: 'res-dnsniffer',
    name: 'Domain lists',
    blurb: '381 million registered domains, as CSV',
    title: 'Download every registered domain name',
    intro:
      'DNSniffer keeps a copy of the whole registered-domain index and publishes it as zipped CSV, free and with no key. Take all 381 million names, one TLD at a time, or only the names that appeared in the last 24 hours. Each row carries the domain, its zone and the certificate issuer that last touched it, so a fresh list of new businesses is one download away.',
    facts: [
      { label: 'Domains', value: '381 million registered names' },
      { label: 'Subdomains', value: '777 million hostnames seen in certificate logs' },
      { label: 'Format', value: 'Zipped CSV, one row per domain' },
      { label: 'Refresh', value: 'Daily for the main lists, weekly or monthly for slices' },
      { label: 'Access', value: 'Free public API and files. No key, no rate limit' },
      { label: 'Cost', value: 'Free' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Pull the names registered in the last 24 hours to catch new businesses before they show up anywhere else.',
      'Match a CRM against the .com and .co.uk lists to find the domain behind a company name.',
      'Find every domain under one certificate issuer when you want sites that are actually live.',
      'Take a whole TLD into a spreadsheet for research, enrichment or a market map.',
    ],
    caution:
      'A registered domain is not a company and not a person. Pair it with the Overture places list or read the site before you treat it as a lead.',
    panel: 'dnsniffer',
    note: 'Free to download and search, no account. We are not an affiliate of DNSniffer.',
    links: [
      {
        label: 'Free domain tools',
        href: 'https://dnsniffer.com/tools',
        note: 'DNS history, typosquatting, subdomains and domain search, all without an account.',
      },
      {
        label: 'API documentation',
        href: 'https://dnsniffer.com/api/docs',
        note: 'The JSON API behind the tools, with an OpenAPI document.',
      },
      {
        label: 'Newly registered feed',
        href: 'https://dnsniffer.com/new',
        note: 'What got registered today, from zone files and certificate logs.',
      },
      {
        label: 'DNSniffer',
        href: 'https://dnsniffer.com/',
        note: 'The index itself: 381 million domains, searchable.',
      },
    ],
  },
  {
    id: 'res-ads',
    name: 'Google Ads report',
    blurb: 'Weekly ad buyers from Google, as gzip CSV',
    title: 'See which companies buy ads, week by week',
    intro:
      'Google publishes a transparency report for every advertiser it runs ads for: name, country, the surfaces the ads appeared on, impression counts and the first and last day an ad was seen. A Hugging Face mirror keeps the last few months as gzip CSV, two parts per week of about 50 MB each, plus a monthly roll-up. It is the cheapest way to find businesses that already spend on advertising, and to see which of your competitors started or stopped.',
    facts: [
      { label: 'Rows', value: 'One per advertiser per week' },
      { label: 'Files', value: 'Two gzip CSV parts per week, about 50 MB each' },
      { label: 'History', value: '28 weeks and 5 monthly roll-ups in the mirror today' },
      {
        label: 'Fields',
        value: 'Advertiser id and name, location, regions, surfaces, impressions, first and last ad shown, page url, funded',
      },
      { label: 'Refresh', value: 'Weekly, with a monthly roll-up' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Find every advertiser in a niche before you pitch them, instead of guessing who has a budget.',
      'Watch a competitor week by week and see when a new campaign starts.',
      'Filter by country and impressions to build a list of businesses already paying for traffic.',
      'Check whether a company that says it advertises actually appears in the report.',
    ],
    caution:
      'An entry means Google showed ads for that advertiser. Impressions are not spend, and a name in the file is not a contact or a decision maker.',
    panel: 'ads',
    note: 'Free to download, no account. The mirror is a third-party copy of Google\u2019s public report.',
    links: [
      {
        label: 'Google Ads Transparency',
        href: 'https://adstransparency.google.com/',
        note: 'The source: search any advertiser and see the ads they run.',
      },
      {
        label: 'The mirror on Hugging Face',
        href: 'https://huggingface.co/datasets/najeh-halawani/google-ads-transparency',
        note: 'The same weekly files, browsable, with the update dates.',
      },
      {
        label: 'Google Transparency Report',
        href: 'https://transparencyreport.google.com/ads/overview',
        note: 'What Google publishes and how the aggregation is built.',
      },
    ],
  },
  {
    id: 'res-companies',
    name: 'Company list',
    blurb: '24M companies with domain, size and industry',
    title: 'Download 24 million companies with their domains',
    intro:
      'People Data Labs released its free company dataset under CC BY 4.0: about 22 million businesses with name, website, industry, employee range, founding year and headquarters. A mirror on Hugging Face keeps the July 2025 copy as one 2.4 GB gzip file of JSON lines, roughly 24 million records. One download gives you a domain list to match against your CRM, an industry filter to pick a niche and a size band to drop the micro-companies.',
    facts: [
      { label: 'Companies', value: 'About 24 million, worldwide' },
      { label: 'File', value: 'free_company_dataset.json.gz, 2.4 GB, one JSON object per line' },
      { label: 'Fields', value: 'Name, website, industry, size, founded, locality, region, country, LinkedIn url' },
      { label: 'Licence', value: 'CC BY 4.0, commercial use allowed with attribution' },
      { label: 'Refresh', value: 'Quarterly at the source; this copy is from 2025-07-28' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Match your CRM against 24 million domains to fill in industry, size and headquarters.',
      'Pull every company in one industry and one employee band before a campaign.',
      'Use the LinkedIn url to find the page a decision maker actually posts from.',
      'Check a prospect exists as a company before you spend time on the domain.',
    ],
    caution:
      'The file has no phone numbers and no personal emails, and the free set only keeps companies with a current employee in the PDL data. Expect dead domains and renamed companies.',
    links: [
      {
        label: 'Download the file',
        href: 'https://huggingface.co/datasets/andreaaltomani/company-dataset/resolve/main/free_company_dataset.json.gz',
        note: '2.4 GB, gzip JSON lines. Save it to disk rather than opening it in a tab.',
      },
      {
        label: 'The dataset page',
        href: 'https://huggingface.co/datasets/andreaaltomani/company-dataset',
        note: 'The mirror, with the date it was copied.',
      },
      {
        label: 'Field reference',
        href: 'https://docs.peopledatalabs.com/docs/free-company-dataset',
        note: 'What each field means and the canonical industry and size values.',
      },
      {
        label: 'People Data Labs',
        href: 'https://www.peopledatalabs.com/company-dataset',
        note: 'The original download, in CSV, pipe-delimited and JSON.',
      },
    ],
  },
  {
    id: 'res-fsq',
    name: 'Foursquare places',
    blurb: '100M+ places, free after one click',
    title: '100 million places from Foursquare, free',
    intro:
      'Foursquare publishes its Open Source Places as monthly parquet releases: more than 100 million venues with name, category, address, coordinates, phone, website and opening hours. It is Apache-2.0 and free, but the Hugging Face copy is gated, so you accept the terms once with your own account and then every release downloads normally. Use it when Overture\u2019s places file has a gap in a city, or to cross-check categories.',
    facts: [
      { label: 'Places', value: 'More than 100 million venues' },
      { label: 'Format', value: 'Parquet, one folder per release date' },
      { label: 'Fields', value: 'Name, category, address, coordinates, phone, website, hours, popularity' },
      { label: 'Licence', value: 'Apache-2.0, commercial use allowed' },
      { label: 'Refresh', value: 'Monthly releases' },
      { label: 'Access', value: 'Gated: one click to accept the terms, then free' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Fill the gaps in a city where Overture has few venues.',
      'Cross-check a category before you buy a list in that niche.',
      'Take phone and website for venues that Overture lists without contact details.',
      'Build a map of a trade area with real opening hours attached.',
    ],
    caution:
      'The gate is real: without a Hugging Face account that has accepted the terms, the download links answer 401. Plan for the extra step.',
    links: [
      {
        label: 'Request access on Hugging Face',
        href: 'https://huggingface.co/datasets/foursquare/fsq-os-places',
        note: 'Accept the terms once, then browse the monthly parquet folders.',
      },
      {
        label: 'Foursquare OS Places',
        href: 'https://opensource.foursquare.com/os-places/',
        note: 'The product page, the schema and the release notes.',
      },
      {
        label: 'How to request gated access',
        href: 'https://huggingface.co/docs/hub/datasets-gated',
        note: 'Hugging Face instructions for requesting dataset access.',
      },
    ],
  },
  {
    id: 'res-wdc',
    name: 'Website markup',
    blurb: 'Schema.org LocalBusiness data from 1.4M sites',
    title: 'Business details lifted from 1.4 million websites',
    intro:
      'Web Data Commons reads the schema.org markup that sites publish for search engines and keeps it as open data. The December 2024 release splits it by class: LocalBusiness covers 1.46 million sites and 27.2 million pages, Restaurant 84 thousand sites, Hotel 24 thousand, JobPosting 63 thousand. The files are N-Quads, gzipped, one folder per class and chunked by pay-level domain, free and with no key.',
    facts: [
      { label: 'Local business', value: '1,456,650 sites, 27.2M pages, 2.2B quads' },
      { label: 'Restaurants', value: '84,256 sites, 1.19M pages' },
      { label: 'Hotels', value: '24,641 sites, 1.96M pages' },
      { label: 'Jobs', value: '63,320 sites, 3.6M pages' },
      { label: 'Format', value: 'N-Quads, gzip, one folder per class' },
      { label: 'Licence', value: 'Free for research and commercial use, cite the WWW 23 poster' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Pull names, addresses, phones and opening hours straight from the sites that publish them.',
      'Take job postings as a hiring signal before a company announces anything.',
      'Find shops and restaurants with a price range and rating already attached.',
      'Join a domain to the same domain in the Overture or DNSniffer lists.',
    ],
    caution:
      'Only pages that publish schema.org markup are in the file, and the same page can appear in several classes. Quads are not rows: each fact is one line.',
    panel: 'wdc',
    note: 'Free to download, no account. Run by the University of Mannheim.',
    links: [
      {
        label: 'The full subset table',
        href: 'https://webdatacommons.org/structureddata/2024-12/stats/schema_org_subsets.html',
        note: 'Every class with its counts, sizes and lookup files.',
      },
      {
        label: 'Web Data Commons',
        href: 'http://webdatacommons.org/structureddata/',
        note: 'The project, the extraction method and the earlier releases.',
      },
      {
        label: 'Extraction and formats',
        href: 'https://webdatacommons.org/structureddata/',
        note: 'How the quads are produced and how to read them, from the project itself.',
      },
    ],
  },
  {
    id: 'res-owi',
    name: 'Open web index',
    blurb: 'Daily crawl, 941 collections, login to pull',
    title: 'A daily crawl of the web, 941 collections deep',
    intro:
      'Open Web Index crawls the web every day and publishes each day as a dated partition: about 3 million documents per site, 8 to 14 GB, as Parquet with a CIFF index. The catalogue lists 941 collections, 940 of them held in full, from the main crawl and the Wikipedia slice to the GPU and mirror collections. Browsing the catalogue is free; the download itself goes through LEXIS with an EUDAT login, because that is where you accept the licence.',
    facts: [
      { label: 'Collections', value: '941 catalogued, 940 held in full' },
      { label: 'One day', value: '2 to 4 million documents, 8 to 14 GB' },
      { label: 'Format', value: 'Parquet plus a CIFF index, WARC on request' },
      { label: 'Licence', value: 'Open Web Index License V1.0' },
      { label: 'Access', value: 'Catalogue is open; every download needs a LEXIS login' },
      { label: 'Cost', value: 'Free with an institutional or EUDAT account' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Search a full daily snapshot of the web instead of a search engine API.',
      'Build a keyword corpus for a niche without scraping anything yourself.',
      'Track how a topic appears across sites on one specific day.',
      'Feed a local search index or a model with text you are allowed to keep.',
    ],
    caution:
      'There is no anonymous download: the catalogue is public, the files are not. The CLI is the supported route and it wants the same LEXIS login.',
    links: [
      {
        label: 'The catalogue',
        href: 'https://openwebindex.eu/datasets',
        note: 'Every collection with its day, document count, size and licence.',
      },
      {
        label: 'Get access',
        href: 'https://openwebindex.eu/docs/get-access',
        note: 'The LEXIS account, the licence step and the CLI, in order.',
      },
      {
        label: 'Getting the data',
        href: 'https://openwebindex.eu/docs/download',
        note: 'How owilix lists and pulls a dataset once you are signed in.',
      },
    ],
  },
  {
    id: 'res-uscompanies',
    name: 'US company registry',
    blurb: '12,132,292 American companies, one file',
    title: 'Every American company the states publish, in one file',
    intro:
      '12,132,292 companies taken from the official US state registries and normalised into one table: legal name, registry number, status, city, ZIP, state and country. One gzipped CSV, about 602 MB, refreshed monthly. It is the plain registry record, so it carries no website, phone or email, and it is the right file to check whether a company is real, still active and registered where it claims to be.',
    facts: [
      { label: 'Records', value: '12,132,292 companies' },
      { label: 'Format', value: 'One CSV, gzip, about 602 MB' },
      { label: 'Refresh', value: 'Monthly, matching the registers' },
      { label: 'Fields', value: 'Company id, registry number, legal name, status, city, ZIP, state, country' },
      { label: 'Coverage', value: 'US state registries, one row per registration' },
      { label: 'Licence', value: 'Follows each state register; check before you resell it' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Check that a company on a lead list is registered and still active before you call it.',
      'Find every company registered in a city or ZIP, then join the names to a places list.',
      'Match a CRM by normalised legal name when the domain is missing or wrong.',
      'Spot companies that filed recently and still have no website in your other lists.',
    ],
    caution:
      'No website, phone or contact person. Names are upper-cased and stripped, so match on name plus city, and expect the odd register that lags months behind.',
    links: [
      {
        label: 'Download the CSV',
        href: 'https://huggingface.co/datasets/companies-directory/united-states-companies-official/resolve/main/us-companies-official.csv.gz',
        note: 'The whole file, 602 MB gzipped. Gunzip it, then read it with DuckDB, pandas or Excel.',
      },
      {
        label: 'Dataset card and columns',
        href: 'https://huggingface.co/datasets/companies-directory/united-states-companies-official',
        note: 'Field descriptions, the source register list and the update history.',
      },
      {
        label: 'companies.directory',
        href: 'https://companies.directory/',
        note: 'The project behind the file, with a searchable version and an API.',
      },
    ],
    note: 'Free to download, no account. Licence follows each state register.',
  },
  {
    id: 'res-worldfirms',
    name: 'World firms & ownership',
    blurb: '3,349,848 legal entities with an LEI',
    title: 'Who owns whom, for 3.3 million legal entities',
    intro:
      'Every legal entity that holds a Legal Entity Identifier, with its jurisdiction, legal form, status, headquarters and the ownership links between them. 3,349,848 entities in the 2026-11-03 snapshot, plus a relationships table, product and brand owners, and per-country aggregates. Refreshed monthly on the second day. This is the file that answers who the parent is instead of guessing from a logo.',
    facts: [
      { label: 'Entities', value: '3,349,848 with an LEI, sole traders removed' },
      { label: 'Entities file', value: 'entities.parquet, about 168 MB' },
      { label: 'Relationships', value: 'relationships.parquet, about 7.5 MB' },
      { label: 'Refresh', value: 'Monthly, on the second day' },
      { label: 'Sources', value: 'GLEIF, Wikidata, EDINET, Open Food Facts' },
      { label: 'Licence', value: 'Mixed CC0, ODbL and Japanese public data terms, per source' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Find the parent group behind a brand before you pitch the wrong entity.',
      'Join an LEI to a CRM or a contract record and keep one identity per company.',
      'Filter to entities registered in the last year for a fresh-business list.',
      'Map a product or brand to the company that owns it, then to its country.',
    ],
    caution:
      'Only entities that registered for an LEI are here, so small firms and most sole traders are missing. Read the per-source licence before republishing.',
    links: [
      {
        label: 'Download the entities table',
        href: 'https://huggingface.co/datasets/Lilambd/world-firms/resolve/main/entities.parquet',
        note: '168 MB parquet. Read it with DuckDB or pandas, no conversion needed.',
      },
      {
        label: 'Dataset card and every file',
        href: 'https://huggingface.co/datasets/Lilambd/world-firms',
        note: 'Ownership, products, aggregates and the licence table, file by file.',
      },
      {
        label: 'GLEIF search',
        href: 'https://search.gleif.org/',
        note: 'Look up one LEI by hand when you only need a single company.',
      },
    ],
    note: 'Free to download, no account. Monthly snapshot, 2026-11-03.',
  },
  {
    id: 'res-openregistry',
    name: 'Open registry snapshots',
    blurb: 'AU, CZ, FR, NO and NZ company registers',
    title: 'Five national company registers, with their history',
    intro:
      'Normalised snapshots of the Australian, Czech, French, Norwegian and New Zealand company registers: company id, legal name, status and registered address, with the retrieval date kept so you can see how a company changed. Five parquet files, about 48 MB in total, refreshed weekly. Apache-2.0, so it can go straight into a product.',
    facts: [
      { label: 'Jurisdictions', value: 'AU, CZ, FR, NO and NZ' },
      { label: 'Format', value: 'One parquet per country, about 48 MB in total' },
      { label: 'Refresh', value: 'Weekly snapshots, each row stamped with its retrieval date' },
      { label: 'Fields', value: 'Jurisdiction, company id, legal name, status, registered address' },
      { label: 'Licence', value: 'Apache-2.0' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Look up the official company id for a prospect in one of the five countries.',
      'Compare two snapshots to find companies that started or stopped trading.',
      'Join a register entry to a website list by name and address.',
      'Keep a dated record of a company status for compliance work.',
    ],
    caution:
      'Five countries only, no contact details, and a weekly snapshot is always behind the live register. Check the status before you rely on it.',
    links: [
      {
        label: 'Download the snapshots',
        href: 'https://huggingface.co/datasets/Sophymarine/openregistry-snapshots/tree/main/data',
        note: 'One parquet per country, with sizes. Pick the countries you need.',
      },
      {
        label: 'Dataset card',
        href: 'https://huggingface.co/datasets/Sophymarine/openregistry-snapshots',
        note: 'The schema, the identifier formats and the DuckDB examples.',
      },
      {
        label: 'Preview the rows',
        href: 'https://huggingface.co/datasets/Sophymarine/openregistry-snapshots/viewer',
        note: 'The built-in viewer, if you want to look before you download.',
      },
    ],
    note: 'Free to download, no account. Apache-2.0.',
  },
  {
    id: 'res-ukch',
    name: 'UK Companies House',
    blurb: 'The whole UK register, refreshed every day',
    title: 'Every UK company, one zip, updated daily',
    intro:
      'Companies House publishes its whole register as a free daily file: company name, number, status, incorporation date, registered address, SIC codes, accounts and confirmation-statement dates. Today it is one 470 MB zip, or seven parts of about 70 MB each. It is the cleanest new-business source in Europe, because every UK company has to be on it and the file is dated the same day.',
    facts: [
      { label: 'Format', value: 'One CSV zip, or seven parts' },
      { label: 'Size', value: 'About 470 MB zipped today' },
      { label: 'Refresh', value: 'Every working day, dated in the file name' },
      { label: 'Fields', value: 'Name, number, status, incorporation date, address, SIC codes, accounts dates' },
      { label: 'Licence', value: 'Open Government Licence v3.0, commercial use allowed with attribution' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Pull the companies incorporated in the last 30 days and filter by SIC code.',
      'Find every company registered at one address, often an accountant or a serviced office.',
      'Check that a UK prospect is active and how long it has traded.',
      'Join the register to a website list by company name to find firms with no site.',
    ],
    caution:
      'The basic file has no directors, no persons with significant control and no email. Those are separate products, and the file is a snapshot of the register, not a live check.',
    links: [
      {
        label: 'Download the daily file',
        href: 'https://download.companieshouse.gov.uk/en_output.html',
        note: 'The dated zip and the seven-part split, refreshed every working day.',
      },
      {
        label: 'What is in the data',
        href: 'https://www.gov.uk/guidance/companies-house-data-products',
        note: 'Field list, the other products and the licence terms.',
      },
      {
        label: 'Companies House API',
        href: 'https://developer.company-information.service.gov.uk/',
        note: 'For one company at a time, including officers and filings. Free key.',
      },
    ],
    note: 'Free to download, no account. Open Government Licence v3.0.',
  },
  {
    id: 'res-technographics',
    name: 'Website technologies',
    blurb: '18.3M businesses, the tech they run and how to reach them',
    title: 'Every business, and the technologies its website runs',
    intro:
      'A host-by-host read of the software visible on 18,312,645 business websites: CMS, shop platform, analytics, tag manager, CDN, JavaScript framework, payment and marketing tools, stored as one comma-separated list per site. Each row also carries the business name, category, city, region and country, plus emails and phones where they were found, so the technology is the filter and the contact is the payload. The whole table is here, not a per-technology sample.',
    facts: [
      { label: 'Rows', value: '18,312,645 business websites' },
      { label: 'Columns', value: '15, including host, name, category, locality, region, country, emails, phones, technologies, popularity rank' },
      { label: 'Technologies', value: 'One comma-separated list per site, every tool detected on that host' },
      { label: 'Full table', value: 'places_tech.parquet, 1.79 GB, with emails and phones typed as lists' },
      { label: 'Lookup table', value: 'tech_lookup.parquet, 601 MB: domain, technologies, popularity rank' },
      { label: 'CSV', value: 'all_domains_tech.csv, 3.49 GB: 15,366,242 domains, popularity rank and technologies, no contacts' },
      { label: 'Cost', value: 'Free. No key, no signup' },
    ],
    usesTitle: 'What people use it for',
    uses: [
      'Pull every Shopify store in one country with the emails already attached.',
      'Find WordPress sites in a city and pitch speed or maintenance work.',
      'Build a list of sites still on an old framework as a redesign signal.',
      'Filter by the tool you sell into instead of buying a list that only claims the match.',
    ],
    caution:
      'Detection is an observation, not proof: a site can run a tool server-side and never expose it, and a tag can outlive the tool. The technologies column is one comma-separated string, so match the whole token rather than a substring, or WooCommerce will answer a search for Commerce. Check the licence before you redistribute the rows.',
    links: [
      {
        label: 'Download the full table (1.79 GB)',
        href: 'https://huggingface.co/datasets/Jurajbrando/Money-Leaks/resolve/main/places_tech.parquet',
        note: 'Every row, with emails and phones typed as lists.',
      },
      {
        label: 'Download the CSV (3.49 GB)',
        href: 'https://huggingface.co/datasets/Jurajbrando/Money-Leaks/resolve/main/all_domains_tech.csv',
        note: '15,366,242 domains with their technologies, in plain CSV. No company or contact columns.',
      },
      {
        label: 'Download the lookup (601 MB)',
        href: 'https://huggingface.co/datasets/Jurajbrando/Money-Leaks/resolve/main/tech_lookup.parquet',
        note: 'Domain, technologies and popularity rank only, when you do not need contacts.',
      },
      {
        label: 'See every file in the dataset',
        href: 'https://huggingface.co/datasets/Jurajbrando/Money-Leaks/tree/main',
        note: 'To search by technology first, use the free Technology filter on this site.',
      },
    ],
    note: 'Free to download, no account.',
  },
];

export const getResource = (id: string): ResourceDef | undefined => RESOURCES.find((r) => r.id === id);
