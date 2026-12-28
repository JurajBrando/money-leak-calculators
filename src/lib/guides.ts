export const guides = [
  {
    slug: 'is-highlevel-worth-it',
    title: 'Is HighLevel worth it?',
    id: 'highlevel',
    intro:
      'Start with the bills you can actually cancel. Six subscriptions at $90 cost $540 a month. Replacing all six with a $297 plan leaves $243 before messaging and migration.',
    heading: 'What if you keep four tools?',
    detail:
      'Cancelling two saves $180. The same plan now adds $117 a month. A sale worth $800 at a 40% contribution margin brings in $320, so one additional sale covers that gap. If the sale would have happened anyway, count only the subscription difference.',
    test: 'Run one follow-up flow alongside a control group. Compare closed sales per lead, subtract message charges and spread migration costs over your expected time on the platform.',
  },
  {
    slug: 'hyros-roi-calculator',
    title: 'HYROS ROI calculator',
    id: 'hyros',
    intro:
      'Start with how much ad spend you can reallocate. At $20,000 monthly spend, a 25% untracked share and 25% misallocation imply $1,250 of exposed budget.',
    heading: 'How much can you recover?',
    detail:
      'If better attribution helps reclaim a quarter of that budget, the benefit is $312.50. At a hypothetical $250 total monthly cost, that leaves $62.50, or 25% ROI. Enter the actual vendor quote below. A newly attributed order is not automatically a new sale.',
    test: 'Choose a single campaign and match transactions to orders after refunds. Change allocation on a small segment, then check whether contribution after advertising improves.',
  },
  {
    slug: 'best-crm-for-home-services',
    title: 'Best CRM for home service businesses',
    id: 'quoteiq',
    intro:
      'For a crew that needs to move from a quote to a scheduled visit and invoice, start with QuoteIQ. For a business that already has dispatch software and loses leads before booking, test HighLevel first.',
    heading: 'Follow a real job through both systems',
    detail:
      'Ask the office to record a missed call, issue an estimate, reschedule the visit and collect payment. Check what the technician sees on a phone. Record duplicate entries, time spent and the plan required for every employee.',
    test: 'A $450 job with 35% contribution leaves $157.50 to cover overhead. Divide the full monthly software bill by $157.50 and round up to see how many additional jobs would justify it.',
  },
  {
    slug: 'highlevel-vs-hubspot',
    title: 'HighLevel vs HubSpot',
    id: 'highlevel',
    intro:
      'Start with HubSpot’s free CRM for a shared contact history and a simple pipeline. Shortlist HighLevel if you manage separate client accounts and want forms, booking and follow-up together.',
    heading: 'Compare the same workflow',
    detail:
      'Build one form, assign a contact, book a call and trigger a reminder. Record the lowest plan that can complete every step. Include paid seats, message usage and any software you still need.',
    test: 'If the free CRM covers the workflow, paying for a bundle needs measurable time savings or additional sales. If several tools can be retired, use only those bills as the baseline.',
  },
  {
    slug: 'best-software-for-reducing-business-expenses',
    title: 'Best software for reducing business expenses',
    id: 'wise',
    intro:
      'Look at the largest recurring line you can change. Compare Wise for currency costs, Metricool for social scheduling and HighLevel for overlapping marketing subscriptions.',
    heading: 'Calculate a switching threshold',
    detail:
      'A one percentage point fee reduction on $250,000 in annual transfers is worth $2,500 before fixed fees. Saving $50 a month on software is worth $600 a year. A $900 migration would take 18 months to recover at that rate.',
    test: 'Use actual invoices and renewal dates. Rank opportunities by first-year benefit after setup, training and the remaining contract term. Recheck the first full invoice against the estimate.',
  },
];
export const discount = '/tools/discount-calculator/';

export const titles: Record<string, string> = {
  '/website-report/': 'Website business report and SEO audit',
  '/about/': 'About Efficient Ads',
  '/compare/': 'Find and compare business software',
  '/software/': 'Software calculators by business goal',
  '/free-trials/': 'Free plans, trials and credits for business software',
  ...Object.fromEntries(guides.map((g) => ['/guides/' + g.slug + '/', g.title])),
};
