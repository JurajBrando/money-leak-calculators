/**
 * Agency-first offer directory (Tier 1 small agencies, Tier 2/3 self-serve).
 * Edit names, one-liners and links here — the homepage renders from this file.
 * Links are Brando's affiliate/referral links; keep them exact.
 */
export interface AgencyOffer {
  name: string;
  /** One plain line: what it does for an agency (or a solo operator, Tier 2/3). */
  line: string;
  href: string;
  /** Internal calculator page id, when one exists on this site. */
  calcId?: string;
  /** Free resource rather than a paid offer. */
  free?: boolean;
  /** Headline free tier / trial / credits hook, from Brando's free-tier sheet. */
  freeHook: string;
  /** Honest catch / terms, shown as small print. */
  catch: string;
  /** 0 free-forever/credits, 1 no-card trial, 2 trial/other free start, 3 demo/none. */
  freeRank: 0 | 1 | 2 | 3;
}

export interface AgencyGroup {
  id: string;
  title: string;
  detail: string;
  offers: AgencyOffer[];
}

/** Tier 1 — small agencies. The homepage leads with these, grouped by workflow. */
export const AGENCY_GROUPS: AgencyGroup[] = [
  {
    id: 'acquisition',
    title: 'Client acquisition & outreach',
    detail:
      'Find prospects and run outreach across many client domains and mailboxes without mixing clients up.',
    offers: [
      {
        name: 'Smartlead',
        freeHook: '14-day free trial — no card',
        catch: 'Bring your own mailboxes/domains.',
        freeRank: 1,
        line: 'Cold email infrastructure for client campaigns: many mailboxes, warmup, rotation and one reply inbox.',
        href: 'https://smartlead.ai/?via=juraj',
      },
      {
        name: 'Manyreach',
        freeHook: '250 free credits + 14-day trial',
        catch: '1 credit = 1 email; bring your own domains/mailboxes.',
        freeRank: 0,
        line: 'Cold email campaigns and lead lists, built for sending on behalf of multiple clients.',
        href: 'https://go.manyreach.com/?prtnr=juraj',
      },
      {
        name: 'Manyreach free founders list',
        freeHook: 'Free downloadable lead list',
        catch: 'Static US founders/CEOs list; no ongoing platform credits.',
        freeRank: 0,
        line: 'Free list of founders/CEOs of US companies hiring a marketing team — a starting list for agency outreach.',
        href: 'https://www.manyreach.com/free-cold-email-contact-lists/founders-or-ceos-of-us-companies-hiring-a-marketing-team?prtnr=juraj&utm_source=leads_marketing_ceo',
        free: true,
      },
      {
        name: 'Apollo',
        freeHook: 'Free Forever plan',
        catch: 'Monthly credits; per-seat credit pool, sequence & export caps.',
        freeRank: 0,
        line: 'B2B contact database and outreach sequences for building client prospect lists.',
        href: 'https://get.apollo.io/pivopolitickeinovacieveselychobcanov6926',
      },
      {
        name: 'Seamless.AI',
        freeHook: 'Free license: 50 credits — no card',
        catch: 'Credits do not replenish (1/email, 5/phone, 6/full contact); paid plans are quote-only.',
        freeRank: 0,
        line: 'Find verified business contacts for client campaigns.',
        href: 'https://get.seamless.ai/xr3cenoudmjv',
      },
      {
        name: 'Sendburg',
        freeHook: 'Free Forever: 10,000 credits/mo — no card',
        catch: '1 seat, no CSV export, direct dials, CRM, API or MCP on free.',
        freeRank: 0,
        line: 'Find decision-maker email addresses for the companies you want as clients.',
        href: 'https://app.send-burg.com/login?ref=9R8ESQ5F',
      },
      {
        name: 'Leads.cm',
        freeHook: 'Free trial advertised',
        catch: 'Paid baseline is $20/mo for unlimited exports; verify exact trial terms in checkout.',
        freeRank: 2,
        line: 'Search and export LinkedIn leads by title, keyword and country for client prospecting.',
        href: 'https://123brando--verkaufstunnel.thrivecart.com/leadscm-unlimited-leads-offer/',
      },
      {
        name: 'Explee',
        freeHook: '$30 free credits (~750 emails)',
        catch: 'Card required (temporary hold possible); pay-as-you-go after.',
        freeRank: 0,
        line: 'Segment-based prospecting: find companies that match the profile your clients sell to.',
        href: 'https://explee.com/?utm_source=Juraj+Brandobur&utm_medium=affiliate&utm_campaign=Explee&ref=brandojuraj36',
      },
      {
        name: 'PhantomBuster',
        freeHook: 'Free tier + 14-day trial',
        catch: 'Free = 30 min/mo, 1 slot, 10-row export cap; trial = 2 hrs + starter credits.',
        freeRank: 0,
        line: 'Automate lead extraction and enrichment steps your team repeats for every client.',
        href: 'https://phantombuster.com?deal=juraj74',
      },
      {
        name: 'Sendr',
        freeHook: '14-day trial + 1,500 credits',
        catch: 'Paid plans start after trial.',
        freeRank: 2,
        line: 'Add personalised outreach touches to client acquisition campaigns.',
        href: 'https://sendr.cello.so/gbD8PgNDYQv',
      },
      {
        name: 'BabyLoveGrowth',
        freeHook: '3-day free trial',
        catch: 'Auto-bills after 3 days unless canceled; 90-day traffic guarantee has strict terms.',
        freeRank: 2,
        line: 'SEO content engine for client sites that need a steady stream of articles.',
        href: 'https://babylovegrowth.ai/?via=juraj',
      },
      {
        name: 'WhitePress',
        freeHook: 'Free account — pay per placement',
        catch: 'Content/PR marketplace; no free publishing credits.',
        freeRank: 3,
        line: 'Sponsored articles and link building you can deliver as a client service.',
        href: 'https://www.whitepress.com/d84ve',
      },
      {
        name: 'PLAI',
        freeHook: 'Free tier / limited access',
        catch: 'Capped usage on free access; full ad tiers are paid.',
        freeRank: 0,
        line: 'AI ad creative and campaign help for running client ads faster.',
        href: 'https://app.plai.io/?rfsn=7874301.f07fd9',
      },
      {
        name: 'Metricool',
        freeHook: 'Free Forever plan',
        catch: 'Caps connected brands/accounts, scheduling volume & analytics history.',
        freeRank: 0,
        line: 'Schedule, manage and report social media across all your client accounts in one place.',
        href: 'https://my.mtr.cool/NEMGNE',
      },
      {
        name: 'Pin Generator',
        freeHook: '3 free preview posts — no card',
        catch: 'Limited testing before choosing a paid credit plan.',
        freeRank: 0,
        line: 'Generate Pinterest pins in bulk for client content campaigns.',
        href: 'https://pingenerator.com/?pgref=brando',
      },
      {
        name: 'Bazzly',
        freeHook: '7-day free trial',
        catch: 'Card required; 5 trial credits, no free plan. Paid is $199/mo per project (170 credits). Warmed-account posting/upvotes are optional paid features — check subreddit and platform rules before using them.',
        freeRank: 2,
        line: 'Find Reddit threads where SaaS buyers ask for recommendations, draft replies with AI, and post from your own account via its extension.',
        href: 'https://bazzly.ai/?atp=Juraj',
      },
    ],
  },
  {
    id: 'crm',
    title: 'CRM & client accounts',
    detail:
      'One system per client, or one system for every client — follow-up that does not depend on someone remembering.',
    offers: [
      {
        name: 'HighLevel',
        freeHook: '14-day free trial',
        catch: 'Card required on most funnels; SMS/email/AI usage billed separately. Promo 30-day trials sometimes run.',
        freeRank: 2,
        line: 'White-label CRM, funnels, SMS/email follow-up and AI employees in separate client accounts you control.',
        href: 'https://www.gohighlevel.com/?fp_ref=brando-gives10',
        calcId: 'highlevel',
      },
      {
        name: 'Keap',
        freeHook: '14-day free trial',
        catch: 'Heavily sandboxed: tight email caps, no live SMS/payments.',
        freeRank: 2,
        line: 'CRM and email automation for small-business clients who need follow-up handled.',
        href: 'https://get.keap.com/x998m0310xtl',
      },
    ],
  },
  {
    id: 'attribution',
    title: 'Ads, attribution & reporting clients can see',
    detail:
      'Clients churn when they cannot see what their money did. These make results visible and defensible.',
    offers: [
      {
        name: 'HYROS & HYROS AIR',
        freeHook: 'AIR: try for free + 90-day money-back',
        catch: 'Core HYROS & VIP/Agency tiers are demo-only; AIR averages $0.10/msg (500/mo min) once active.',
        freeRank: 2,
        line: 'Ad attribution that ties clicks to orders, plus AI remarketing to visitors who leave — reporting clients can check against revenue.',
        href: 'http://hyros.com/affiliate-grow.html?fpr=juraj70',
        calcId: 'hyros',
      },
      {
        name: 'DataFast',
        freeHook: '14-day free trial',
        catch: 'No free forever plan; subscription required afterward.',
        freeRank: 2,
        line: 'Website and revenue analytics you can show clients instead of vanity traffic numbers.',
        href: 'https://datafa.st/?via=juraj',
      },
      {
        name: 'Ambassador',
        freeHook: 'Demo / custom quote — no free tier',
        catch: 'Enterprise referral/partnership platform; no public free tier.',
        freeRank: 3,
        line: 'Referral and affiliate programs you can set up and manage for clients.',
        href: 'http://referral.getambassador.com/6msVFj',
      },
      {
        name: 'CommissionCrowd',
        freeHook: 'Free for sales agents',
        catch: 'Companies/founders pay from £895/yr + 2% fee (or £79/mo, 3-mo min).',
        freeRank: 3,
        line: 'Find commission-based sales partners for your agency or your clients.',
        href: 'https://www.commissioncrowd.com/?ref=jurajbrandobur3',
      },
      {
        name: 'Dealify',
        freeHook: 'No free tier',
        catch: 'Marketplace for paid lifetime deals; 30-day refund window on LTDs.',
        freeRank: 3,
        line: 'Software deals that can cut the cost of tools in your agency stack.',
        href: 'https://dealify.com/?ref=juraj_brandobur',
      },
    ],
  },
  {
    id: 'resell',
    title: 'Client services you can resell or deliver',
    detail:
      'Tools for the businesses you serve. Set them up for clients, support them, and keep the relationship.',
    offers: [
      {
        name: 'QuoteIQ',
        freeHook: '14-day free trial — no card',
        catch: 'Processing fees & AI credit limits apply.',
        freeRank: 1,
        line: 'Estimating, invoicing and scheduling for home-service clients who quote jobs all day.',
        href: 'https://admin-quoteiq.web.app/register?via=juraj',
        calcId: 'quoteiq',
      },
      {
        name: 'CloudTalk',
        freeHook: '14-day trial + $10 calling credit',
        catch: 'Includes 1 number; calls draw down the $10 credit.',
        freeRank: 2,
        line: 'Business phone system with AI answering, so client calls get picked up after hours too.',
        href: 'https://cloudtalk.introw.io/r/Y1MYGwo5',
      },
      {
        name: 'Smartsupp',
        freeHook: 'Free Forever live chat + 14-day trial',
        catch: 'Capped monthly AI/chat conversations.',
        freeRank: 0,
        line: 'Live chat for client websites, with AI help for common questions.',
        href: 'https://www.smartsupp.com/?affil=1242351',
      },
      {
        name: 'Red Points',
        freeHook: '1 month free (referral only)',
        catch: 'For net-new referred brands signing a 12-month contract; no self-serve trial or self-referrals.',
        freeRank: 2,
        line: 'Brand protection: find and take down counterfeit listings for ecommerce clients.',
        href: 'https://www.redpoints.com/request-demo-affiliate/?referredid=255256383275',
        calcId: 'redpoints',
      },
      {
        name: 'Dermis',
        freeHook: 'Free app preview + $30 free credits',
        catch: 'No card required upfront; afterward $299/mo + 5% per AI sale or $449/mo flat.',
        freeRank: 0,
        line: 'Branded patient app with offers and memberships for clinic clients.',
        href: 'https://www.dermis.app/?_from=juraj36',
        calcId: 'dermis',
      },
      {
        name: 'Synder',
        freeHook: '15-day free trial',
        catch: 'No free forever plan; synced transaction caps apply.',
        freeRank: 2,
        line: 'Sync ecommerce sales into accounting automatically for retail clients.',
        href: 'https://partnerstack.synder.com/pivopolitickeinovacieveselychobcanov6926',
      },
      {
        name: 'Dropship.io',
        freeHook: '3-day free trial',
        catch: 'Checkout/card flow; smaller search/AI caps during trial.',
        freeRank: 2,
        line: 'Product research for dropshipping and ecommerce clients.',
        href: 'https://dropship.io/?fpr=juraj-13',
      },
      {
        name: 'Odoo',
        freeHook: 'One App Free (cloud)',
        catch: 'Cloud = 1 app (+ dependencies); Community edition is open-source but self-hosted server costs apply.',
        freeRank: 0,
        line: 'ERP and business apps you can implement for clients who outgrow spreadsheets.',
        href: 'https://www.odoo.com/r/aff-sales0',
      },
    ],
  },
  {
    id: 'team',
    title: 'Team & operations',
    detail: 'Deliver for more clients without every task landing on the founder.',
    offers: [
      {
        name: 'Ataraxis',
        freeHook: 'No free trial',
        catch: 'VA staffing agency; billed monthly for hired assistants. Unlimited free replacements.',
        freeRank: 3,
        line: 'Virtual assistants for front-desk, billing and admin work, so your team can focus on client delivery.',
        href: 'https://ataraxismgmt.com/hire-virtual-assistants/?fpr=juraj-6235be',
        calcId: 'ataraxis',
      },
      {
        name: 'Flowlu',
        freeHook: 'Free Forever plan (2 users) + 7-day trial',
        catch: 'Capped at 100 CRM contacts, 1 pipeline, 1 GB storage.',
        freeRank: 0,
        line: 'CRM, projects, tasks and finance in one workspace for the whole agency team.',
        href: 'https://www.flowlu.com/?fpr=juraj-4ffd03',
      },
    ],
  },
];

/**
 * Tier 2/3 — freelancers and solo founders. Self-serve only:
 * buy and set up yourself, no sales call, no manual closing.
 */
export const SELF_SERVE_OFFERS: AgencyOffer[] = [
  {
    name: 'Systeme.io',
    freeHook: 'Free Forever plan — no card',
    catch: '2,000 contacts, 3 funnels, 1 course, 1 custom domain.',
    freeRank: 0,
    line: 'All-in-one funnels, email and courses for solo founders starting out.',
    href: 'https://systeme.io/?sa=sa004475317845315af7993eab299ca9e26d2888c2',
  },
  {
    name: 'GetResponse',
    freeHook: '14-day trial + free tier option',
    catch: 'Free tier is heavily capped; downgrading after paid plans is restricted.',
    freeRank: 0,
    line: 'Email marketing and landing pages for a one-person list.',
    href: 'https://www.getresponse.com?a=3JVk3YJ6Dg',
  },
  {
    name: 'Wise',
    freeHook: 'Invite fee discount (regional)',
    catch: 'Covers eligible transfer fees only, not FX/external costs.',
    freeRank: 3,
    line: 'Hold, convert and send money internationally for freelance income.',
    href: 'https://wise.com/invite/ath/jurajb101',
  },
  {
    name: 'Webglobe',
    freeHook: 'Periodic free-domain promos',
    catch: 'Requires purchasing eligible paid hosting.',
    freeRank: 3,
    line: 'Domains and hosting (Slovak provider) for your own site.',
    href: 'https://webglobe.sk/?dealer=266740',
  },
  {
    name: 'FLOWii',
    freeHook: 'Free invoicing + 30-day full trial',
    catch: 'Free forever tier caps storage (25 MB) & records on other modules.',
    freeRank: 0,
    line: 'Slovak invoicing and CRM for freelancers and small firms.',
    href: 'https://app.flowii.com/Affiliate/Register?aog=TWPAITtUgkebNmAIt1S5Yg&ru=http%3A%2F%2Fapp.flowii.com%2FAccount%2FRegister',
  },
  {
    name: 'Decodo',
    freeHook: '3-day free trial',
    catch: 'Eligible proxy pools only, small data cap; static/ISP/dedicated proxies typically excluded.',
    freeRank: 2,
    line: 'Proxies and web data collection for your own projects.',
    href: 'https://decodo.com/?utm_medium=affiliate&utm_source=Juraj+Brandobur&promoter_id=15856303&fpr=3637892',
  },
  {
    name: 'Boast',
    freeHook: '14-day free trial — no card',
    catch: 'No permanent free tier.',
    freeRank: 1,
    line: 'Collect and display customer testimonials and reviews.',
    href: 'https://boast.io?via=juraj49',
  },
  {
    name: 'Railway',
    freeHook: '30-day trial ($5 grant) + $5/mo free plan',
    catch: 'Free services sleep when idle; strict CPU/RAM/storage caps.',
    freeRank: 0,
    line: 'Deploy your own apps and side projects without managing servers.',
    href: 'https://railway.com/deploy/nBcd8N?referralCode=fHfcMS',
  },
  {
    name: 'micro1',
    freeHook: 'No free tier — application',
    catch: 'Pays approved partners/contributors for data/videos; not a free SaaS offer.',
    freeRank: 3,
    line: 'Apply to license approved, rights-cleared operational datasets from your company.',
    href: 'https://company.micro1.ai/register/?referralCode=7a3a6a29-09f7-4c7a-8d43-1a2a789d8374&utm_source=referral&utm_medium=share&utm_campaign=job_referral',
    calcId: 'micro1',
  },
];
