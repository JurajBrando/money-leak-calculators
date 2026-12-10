/** Tab labels for the free tools and datasets, written as the benefit first. */
export const TOOL_LABELS: Record<string, string> = {
  'tool-gleif': "Find a company's real owner",
  'tool-ownership': 'Trace who ultimately owns a company',
  'tool-government': 'See who just won a federal contract',
  'tool-funding': 'Catch startups right after they raise',
  'tool-enrichment': 'Add company data to your own list',
  'tool-conversion': 'Convert JSON and JSONL to CSV',
  'tool-normalize': 'Match company names that differ',
  'tool-crm': 'Format any list for a CRM',
  'tool-dns': "Check a domain's email setup",
  'tool-opportunities': 'Rank the best leads in a list',
  'tool-freshness': 'Check if a dataset is still updated',
  'tool-matching': 'Match two lists of companies',
  'tool-business-data': 'Clean, compare and join CSV files',
  'tool-invoice': 'Turn an invoice photo into CSV',
  'tool-site-order': 'Read handwritten orders and drawings',
  'tool-lead-list': 'Clean a lead list in one pass',
  'tool-email-check': 'Check emails before you send',
  'tool-domains': 'Find 381M domains by keyword',
  'tool-tech-filter': 'Find sites by the tech they run',
  'tool-overture-leads': 'Build a lead list from the map',
  'tool-hiring': 'See which tech firms are hiring',
  'tool-new-companies': 'Get the newest company filings',
  'tool-contract-wins': 'Search 22,576 awarded contracts',
};

export const RESOURCE_LABELS: Record<string, string> = {
  'res-sec-form-d': 'Companies that just raised money',
  'res-alltheplaces': 'Store locations from brand locators',
  'res-gleif': 'Legal owners of 3M+ companies',
  'res-fedspend': 'Federal contracts awarded this week',
  'res-usaspending': 'Every US federal award, searchable',
  'res-edgar': 'Public company filings and financials',
  'res-overture': '90M places with phones and websites',
  'res-dnsniffer': '381M registered domains',
  'res-ads': 'Who is buying Google ads this week',
  'res-companies': '24M companies with size and industry',
  'res-fsq': '100M+ places, free to download',
  'res-wdc': '1.4M local business websites',
  'res-owi': 'A daily crawl of the open web',
  'res-uscompanies': '12.1M American companies in one file',
  'res-worldfirms': '3.3M firms with ownership data',
  'res-openregistry': 'Company registers from 5 countries',
  'res-ukch': 'The whole UK register, daily',
  'res-technographics': '33.4M businesses by the tech they run',
};

export const toolLabel = (tool: { id: string; name: string }) =>
  TOOL_LABELS[tool.id] ?? tool.name;

export const resourceLabel = (resource: { id: string; name: string }) =>
  RESOURCE_LABELS[resource.id] ?? resource.name;
