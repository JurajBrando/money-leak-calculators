export interface OfferPage {
  audience: string;
  problem: string;
  next: string;
  freeTool?: { id: string; label: string };
}

export const offerPages: Record<string, OfferPage> = {
  hyros: {
    audience: 'Ecommerce, education, SaaS, call-based businesses and agencies with substantial paid campaigns.',
    problem: 'Ad platforms can claim the same sale or miss it entirely. HYROS helps connect ads to the sales they produce.',
    next: 'Use your own spend and sales figures first. If the estimate makes better tracking worth exploring, ask how HYROS would reconcile one campaign with your actual orders. If tracking is already in place, assess visitor recovery separately. Confirm device recognition and consent requirements before deployment.',
    freeTool: { id: 'tool-campaign-tagging', label: 'Audit your campaign URLs' },
  },
  'hyros-air': {
    audience: 'Online stores, B2B and info businesses with steady traffic and visitors who leave before buying.',
    problem: 'Most visitors leave without buying and without leaving contact details. HYROS AIR builds on HYROS tracking data to recognise some of them, follow up by email and SMS, and answer their questions.',
    next: 'Confirm whether AIR requires Tracking. Before targeting EU or UK visitors, verify identification, email and SMS permissions and geography with HYROS. Ask HYROS how many of your visitors AIR can identify, and whether you can test the extra sales against a holdout group.',
  },
  quoteiq: {
    audience: 'Home service owners and office teams that handle calls, quotes, scheduled jobs, and invoices, especially trades that price by property size.',
    problem: 'Calls and quotes can slip through when they’re spread across phones, spreadsheets, and inboxes. QuoteIQ brings job administration into one workflow, lets customers request their own quote online (InstaQuote), and offers a 24/7 AI call assistant.',
    next: 'Pick the bigger gap from your estimate, missed calls or unsent follow-ups. Use InstaQuote for area-based pricing such as pressure washing, lawn care, window cleaning, sealcoating, pest control, pool service, snow removal or irrigation. For remodels and custom builds, keep an inspection step. Test one job through payment.',
    freeTool: { id: 'tool-missed-lead-calculator', label: 'Check how many extra jobs would pay for better follow-up' },
  },
  dermis: {
    audience: 'Aesthetic clinics and med spas with an existing patient base they may contact.',
    problem: 'A first visit may never lead to a second booking. Dermis builds a branded patient app that sends targeted offers, memberships, rewards and referral prompts.',
    next: 'Try the free clinic app preview using your public website. No credit card or patient records are needed. Compare monthly repeat rates. Ask Dermis to show the app built from your website, how offers are targeted, and how patient consent and data are handled.',
  },
  redpoints: {
    audience: 'Ecommerce, brand protection, and legal teams dealing with copycat websites, counterfeit listings, or impersonation.',
    problem: 'Finding and documenting suspected misuse across stores and marketplaces takes time. Red Points helps teams detect and act on those cases.',
    next: 'Bring two or three documented examples to the demo. Ask which channels Red Points covers, how it checks a match, and how it reports what was removed.',
    freeTool: { id: 'tool-brand-lookalikes', label: 'Check your brand for lookalike domains' },
  },
  ataraxis: {
    audience: 'US healthcare practices (therapy, psychiatry, primary care and specialty clinics) and growing businesses with repeatable admin work they can delegate.',
    problem: 'Front-desk calls, intake, insurance verification, billing and inbox work take time away from patients and clients. Ataraxis places vetted offshore virtual assistants, with a BAA signed for healthcare practices.',
    next: 'List the repeatable tasks behind the estimate and the systems the assistant would log into. Healthcare practices should ask about the BAA, EHR access and how patient data is protected.',
  },
  highlevel: {
    audience: 'Agencies and service businesses managing leads, client accounts, bookings, and campaigns.',
    problem: 'Switching between a CRM, forms, calendars, and email tools makes follow-up harder. HighLevel combines those workflows.',
    next: 'List the tools you would replace and the costs you would retain. Test one inquiry-to-booking flow and confirm the plan fits your account and messaging needs.',
    freeTool: { id: 'tool-missed-lead-calculator', label: 'Estimate the value of missed inquiries' },
  },
  micro1: {
    audience: 'Companies with existing English-language operational documentation or datasets they are authorized to share.',
    problem: 'A company may have useful operational data and need a route to evaluate a commercial data partnership. micro1 reviews submissions for fit.',
    next: 'Use the estimate to decide whether to prepare a high-level data inventory. Confirm ownership and approval internally before applying. Eligibility and compensation depend on micro1’s review.',
  },
  'micro1-video': {
    audience: 'Companies with repeatable physical workflows they can document with permission.',
    problem: 'Teams need to know whether recording work is practical before committing time. This calculator estimates potential proceeds against the recording volume you enter.',
    next: 'Check who can authorize filming and whether the work can be recorded safely. Confirm the tasks, acceptance criteria, and payment terms with micro1 before recording.',
  },
  wise: { audience: 'Businesses paying suppliers, contractors, or staff in another currency.', problem: 'Transfer fees and exchange-rate markups can raise the true cost of overseas payments.', next: 'Compare the amount the recipient would receive for one actual transfer, including fees, at the same time.' },
  systeme: { audience: 'Solo businesses and small teams running landing pages, email, or digital products.', problem: 'Paying for several funnel and email tools can add costs and extra handoffs.', next: 'List what you would replace, then verify the features and limits for one existing funnel before migrating.' },
  metricool: { audience: 'Social media managers and agencies scheduling posts across brands.', problem: 'Planning and reporting across accounts can take extra time and multiple subscriptions.', next: 'Test with one brand and confirm the channels, publishing features, and account limits you need.' },
  getresponse: { audience: 'Small teams running email campaigns and subscriber automations.', problem: 'Email platform costs can change as a list grows and automation needs increase.', next: 'Compare the plan for your active list size and test the automation you rely on most.' },
  phantombuster: { audience: 'Sales and research teams with repeatable data collection tasks.', problem: 'Manual research and list preparation can consume hours each week.', next: 'Test a small approved data source and check output accuracy and platform permissions before using it routinely.' },
  boast: { audience: 'Marketing teams collecting customer testimonials with permission.', problem: 'Coordinating video shoots and approvals can delay customer proof.', next: 'Try a single consented testimonial request and review the customer and approval experience.' },
  flowii: { audience: 'Small teams coordinating sales and back-office administration.', problem: 'Separate tools and repeated data entry add work to everyday operations.', next: 'List the tasks you repeat and test one workflow against the process you already use.' },
  babylovegrowth: { audience: 'Small marketing teams evaluating search-led content production.', problem: 'A thin content pipeline can leave relevant search topics uncovered.', next: 'Pick a few relevant queries and inspect a sample brief and article for quality before committing publication volume.' },
  synder: { audience: 'Ecommerce sellers and bookkeepers reconciling payment and order data.', problem: 'Matching sales, fees, refunds, and payouts manually makes reconciliation slow.', next: 'Test one payout period and reconcile the exported entries against your accounting records.' },
  plai: { audience: 'Small businesses and agencies managing paid ad campaigns.', problem: 'Campaign setup, creative decisions, and reporting can be time-consuming.', next: 'Choose one campaign and compare its setup steps, targeting controls, and reporting with your current workflow.' },
  datafast: { audience: 'Website operators looking to connect marketing traffic to revenue.', problem: 'Traffic reports can leave you unsure which visits turn into revenue.', next: 'Use one checkout flow to test which traffic and payment events are captured.' },
  manyreach: { audience: 'Outbound teams comparing software costs across sending volumes.', problem: 'Subscription and volume pricing can make long-term outreach software costs hard to forecast.', next: 'Compare both pricing models using your current volume and check sending limits and mailbox support.' },
  keap: { audience: 'Small service teams following up with prospects and customers.', problem: 'Manual follow-up can leave leads without reminders or next steps.', next: 'Map your busiest follow-up sequence and check whether your contacts and triggers can fit it.' },
  smartlead: { audience: 'Sales teams that manage outbound email across multiple inboxes.', problem: 'Campaign and reply handling can get fragmented across separate inboxes.', next: 'Test reply routing, opt-outs, and delivery reporting with a small internal run before moving campaigns.' },
  sendr: { audience: 'Sales teams evaluating personalized messages for relevant prospects.', problem: 'Writing account-specific outreach takes time, and generic messages can be easy to overlook.', next: 'Review a few sample messages for accuracy and relevance before using them with prospects.' },
  modulario: { audience: 'Operations teams replacing paper or manual handoffs.', problem: 'Manual approvals and duplicate entries can delay work.', next: 'Pick a recurring handoff and map who owns it before testing a digital version.' },
  decodo: { audience: 'Data teams evaluating infrastructure for permitted web data collection.', problem: 'Unreliable data collection creates retries, gaps, and extra review.', next: 'Validate reliability on an approved source and measure completeness and cost before increasing volume.' },
  ambassador: { audience: 'Businesses comparing customer referral programs with paid acquisition.', problem: 'Referral costs and attribution can be hard to track manually.', next: 'Compare reward cost with your acquisition cost and test tracking on one referral path.' },
  webglobe: { audience: 'Small businesses comparing hosting and domain renewal costs.', problem: 'Introductory rates can hide a higher ongoing bill.', next: 'Check current renewal, migration, and support terms for the sites you would move.' },
  commissioncrowd: { audience: 'B2B teams evaluating independent sales partners.', problem: 'Expanding into a new market can require sales capacity you haven’t built yet.', next: 'Define one market, deal size, and commission model before interviewing sales partners.' },
  flowlu: { audience: 'Small teams coordinating client work, tasks, and sales.', problem: 'Project and sales data spread across tools can make handoffs hard to track.', next: 'Try one project workflow and check task ownership and reporting before consolidating tools.' },
  odoo: { audience: 'Businesses considering an integrated system for sales, inventory, and operations.', problem: 'Spreadsheet-based handoffs can create duplicate work and slow reporting.', next: 'Choose one process, list its integrations, and estimate setup and ongoing support separately.' },
  whitepress: { audience: 'Marketing teams budgeting for editorial placements or sponsored content.', problem: 'Finding suitable publications and tracking placements takes time.', next: 'Review a small shortlist for editorial fit, audience, total cost, and disclosure requirements.' },
  pingenerator: { audience: 'Publishers and shops managing a Pinterest content calendar.', problem: 'Producing variations and scheduling posts can create a regular workload.', next: 'Try a sample batch with your own images and review the output before scheduling.' },
  bundle: { audience: 'Product teams considering social publishing features in their own software.', problem: 'Building and maintaining separate social integrations can tie up engineering time.', next: 'Validate the supported platforms and test the single publishing workflow your users request most.' },
  lumrid: { audience: 'Teams reviewing the quality of an email contact list.', problem: 'Bad addresses waste sends and make campaign metrics harder to interpret.', next: 'Check a small batch against known delivery outcomes and see how ambiguous addresses are labeled.' },
  dropship: { audience: 'Ecommerce operators researching a product before testing it.', problem: 'Picking a product without demand and cost evidence can waste inventory or ad budget.', next: 'Use the research to shortlist a product, then verify margin, fulfillment, and actual test demand.' },
  apollo: { audience: 'B2B sales teams building company and contact lists.', problem: 'Searching for accounts and checking contacts manually takes rep time.', next: 'Test coverage on a small list of target accounts and check current titles and business contact accuracy.' },
  seamless: { audience: 'Sales teams comparing contact research and enrichment options.', problem: 'Manual contact discovery slows list building and qualification.', next: 'Compare a representative sample against your CRM and calculate cost per usable contact.' },
  sendburg: { audience: 'B2B teams comparing company and contact data sources.', problem: 'Raw contact counts can hide poor fit or outdated addresses.', next: 'Check a small target segment for company fit, current roles, and deliverable contacts before buying volume.' },
  dealify: { audience: 'Small teams weighing a software lifetime deal against recurring tools.', problem: 'An upfront discount is only useful if the deal covers the features and usage you need.', next: 'Compare limits, support, and switching costs over your expected use period before purchasing.' },
};
