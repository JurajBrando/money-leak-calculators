import { money as usd, numFmt, pct, type CalcDef } from './types';

export const newCalcs: CalcDef[] = [
  {
    id: 'micro1',
    name: 'micro1',
    blurb: 'Get paid $100K-$3M+ for your operational data',
    category: 'Recommended Software',
    title: 'What could micro1 pay your company for its operational data?',
    intro:
      'micro1 buys approved operational data packages from companies with 30+ employees and pays $100K-$3M+ for them. It is a one-time data transfer, not a monthly subscription.',
    fields: [
      {
        id: 'employees',
        label: 'Employees',
        hint: 'The program starts at 30+ employees (30+ at peak for a defunct company)',
        kind: 'num',
        value: 120,
        min: 0,
        max: 100000,
        step: 10,
      },
      {
        id: 'years',
        label: 'Years of business records you can share',
        hint: 'Contracts, tickets, CRM history, SOPs, project files',
        kind: 'num',
        value: 6,
        min: 0,
        max: 40,
        step: 1,
      },
      {
        id: 'digitalShare',
        label: 'Share of those records already stored digitally',
        hint: 'Paper archives count for less',
        kind: 'pct',
        value: 70,
        min: 0,
        max: 100,
        step: 5,
      },
    ],
    compute: (v, money = usd) => {
      const employees = v.employees ?? 0;
      const years = v.years ?? 0;
      const digital = pct(v.digitalShare ?? 0);
      const eligible = employees >= 30;
      const size = Math.min(1, Math.max(0, (employees - 30) / 2970));
      const depth = Math.min(1, Math.max(0, years / 15));
      const position = size * (0.5 + 0.25 * depth + 0.25 * digital);
      const estimate = eligible ? 100000 + position * 2900000 : 0;
      const low = eligible ? Math.max(100000, estimate * 0.65) : 0;
      const high = eligible ? Math.min(5000000, estimate * 1.45) : 0;
      return {
        label: 'Estimated data package offer',
        month: estimate,
        period: 'total',
        rows: [
          ['Likely range', eligible ? `${money(low)} - ${money(high)}` : 'Not eligible'],
          ['micro1 states', 'USD 100K - 3M+'],
          [
            'Eligibility',
            eligible ? 'Meets the 30+ employee minimum' : 'Below the 30 employee minimum',
          ],
          ['Cost to your company', money(0)],
        ],
        note:
          'A rough estimate, not a micro1 quote. micro1 sets the real offer after your team files a data manifest and its team reviews the package.',
      };
    },
    cta: {
      text: 'micro1 pays companies with 30+ employees $100K-$3M+ for approved operational data packages. The data transfer is a one-time project and costs your team nothing up front.',
      btn: 'Check if your company qualifies',
      url: 'https://company.micro1.ai/register/?referralCode=7a3a6a29-09f7-4c7a-8d43-1a2a789d8374&utm_source=referral&utm_medium=share&utm_campaign=job_referral',
    },
  },
  {
    id: 'micro1-video',
    name: 'micro1 Video Data',
    blurb: 'Get paid $8-$10 per hour of work footage',
    category: 'Recommended Software',
    title: 'What could your team earn filming the work it already does?',
    intro:
      'micro1 pays $8-$10 for every hour of approved real-world work footage it uses to train and evaluate AI. The program takes companies with 3+ employees, anywhere in the world.',
    fields: [
      {
        id: 'employees',
        label: 'Employees who can record their work',
        hint: 'The program starts at 3+ employees',
        kind: 'num',
        value: 40,
        min: 0,
        max: 5000,
        step: 5,
      },
      {
        id: 'hoursPerWeek',
        label: 'Recordable hours per employee per week',
        hint: 'Routine desk or on-site work that can be filmed',
        kind: 'num',
        value: 10,
        min: 0,
        max: 40,
        step: 1,
      },
      {
        id: 'rate',
        label: 'Rate per approved hour',
        hint: 'micro1 states $8-$10 per hour',
        kind: 'money',
        value: 9,
        min: 8,
        max: 10,
        step: 0.5,
      },
    ],
    compute: (v, money = usd) => {
      const employees = v.employees ?? 0;
      const hours = employees * (v.hoursPerWeek ?? 0) * 4.33;
      const monthly = hours * (v.rate ?? 0);
      return {
        label: 'Video data income per month',
        month: monthly,
        rows: [
          ['Approved footage per month', `${numFmt(hours)} hrs`],
          ['Rate per approved hour', money(v.rate ?? 0)],
          ['Over a year', `${money(monthly * 12)}/yr`],
          ['Eligibility', employees >= 3 ? 'Meets the 3+ employee minimum' : 'Below the 3 employee minimum'],
        ],
        note:
          'Only approved footage is paid, so recordings micro1 cannot use earn nothing. The $8-$10 range is what the company is paid per approved hour.',
      };
    },
    cta: {
      text: 'micro1 pays $8-$10 per hour of approved work footage for AI training, and the work keeps running month after month. Applying through this link costs your company nothing.',
      btn: 'Apply for micro1 video data collection',
      url: 'https://company.micro1.ai/register/?referralCode=7a3a6a29-09f7-4c7a-8d43-1a2a789d8374&utm_source=referral&utm_medium=share&utm_campaign=job_referral',
    },
  },
  {
    id: 'hyros-air',
    name: 'HYROS AIR',
    blurb: 'AI remarketing to visitors who leave without buying',
    category: 'Recommended Software',
    title: 'How much could AI follow-up win back from visitors who leave?',
    intro:
      'Most visitors leave without buying and without leaving contact details. HYROS AIR identifies some of them, follows up by email and SMS, and answers their questions. Estimate what a small win-back rate would add.',
    fields: [
      {
        id: 'visits',
        label: 'Website visitors per month',
        hint: 'Unique visitors from your analytics',
        kind: 'num',
        value: 20000,
        min: 0,
        max: 5000000,
        step: 100,
      },
      {
        id: 'buyRate',
        label: 'Visitors who buy or book today',
        kind: 'pct',
        value: 2,
        min: 0,
        max: 100,
        step: 0.1,
      },
      {
        id: 'value',
        label: 'Average order or deal value',
        kind: 'money',
        value: 80,
        min: 0,
        max: 100000,
        step: 5,
      },
      {
        id: 'reach',
        label: 'Non-buyers you could identify and contact',
        hint: 'Your best guess. It depends on consent rules and how many visitors can be recognised',
        kind: 'pct',
        value: 10,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'winback',
        label: 'Contacted visitors who buy because of follow-up',
        kind: 'pct',
        value: 1,
        min: 0,
        max: 100,
        step: 0.1,
      },
    ],
    compute: (v, money = usd) => {
      const leavers = (v.visits ?? 0) * (1 - pct(v.buyRate ?? 0));
      const reached = leavers * pct(v.reach ?? 0);
      const sales = reached * pct(v.winback ?? 0);
      const rev = sales * (v.value ?? 0);
      const base = (v.visits ?? 0) * pct(v.buyRate ?? 0) * (v.value ?? 0);
      return {
        label: 'Estimated extra revenue from follow-up per month',
        month: rev,
        rows: [
          ['Visitors who leave without buying', numFmt(leavers)],
          ['Visitors you could identify and contact', numFmt(reached)],
          ['Extra sales from follow-up', numFmt(sales)],
          ['Revenue from those sales', `${money(rev)}/mo`],
          ['Lift on current revenue', base > 0 ? `${numFmt((100 * rev) / base)}%` : 'Enter a current buy rate'],
        ],
        note: 'Use only contactable visitors with appropriate permissions. Estimate incremental sales against a holdout group to exclude visitors who would return anyway.',
      };
    },
    cta: {
      text: 'HYROS AIR builds on HYROS tracking data to recognise returning and anonymous visitors, follow up by email and SMS, and reply to their questions with an AI trained on your business.',
      btn: 'See HYROS AIR',
      url: 'https://hyros.com/affiliate-grow.html?fpr=juraj70',
    },
  },
  {
    id: 'babylovegrowth',
    name: 'BabyLove Growth',
    blurb: 'Get Google and ChatGPT traffic on autopilot',
    category: 'Get More Customers',
    title: 'What are the search rankings you never built worth?',
    intro:
      'Search and AI assistants now send buyers to whoever published the answer. Estimate the traffic you are leaving on the table without ongoing content.',
    fields: [
      {
        id: 'keywords',
        label: 'Searches per month you could rank for',
        hint: 'Across your topics, on Google and in AI answers',
        kind: 'num',
        value: 5000,
        min: 0,
        max: 500000,
        step: 100,
      },
      {
        id: 'capture',
        label: 'Share you would capture with content',
        kind: 'pct',
        value: 8,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'cpc',
        label: 'What that click would cost in paid ads',
        kind: 'money',
        value: 4,
        min: 0,
        max: 200,
        step: 0.5,
      },
      {
        id: 'convRate',
        label: 'Visitor-to-lead conversion rate',
        kind: 'pct',
        value: 2,
        min: 0,
        max: 100,
        step: 0.5,
      },
      {
        id: 'leadValue',
        label: 'Value of a lead',
        kind: 'money',
        value: 150,
        min: 0,
        max: 100000,
        step: 10,
      },
    ],
    compute: (v, money = usd) => {
      const visits = (v.keywords ?? 0) * pct(v.capture ?? 0);
      const ppc = visits * (v.cpc ?? 0);
      const leads = visits * pct(v.convRate ?? 0);
      const rev = leads * (v.leadValue ?? 0);
      return {
        label: 'Estimated organic opportunity value per month',
        month: rev,
        rows: [
          ['Visits you are not getting', numFmt(visits)],
          ['Equivalent paid traffic cost', `${money(ppc)}/mo`],
          ['Leads you are not getting', numFmt(leads)],
          ['Value of those leads', `${money(rev)}/mo`],
        ],
        note: 'Equivalent paid cost is what the same visits would cost at your cost-per-click. Organic compounds; paid does not.',
      };
    },
    cta: {
      text: 'BabyLove Growth runs your SEO, Google and ChatGPT visibility on autopilot — daily content, positioning and ranking, without hiring an agency.',
      btn: 'Get traffic on autopilot',
      url: 'https://babylovegrowth.ai/?via=juraj',
    },
  },
  {
    id: 'redpoints',
    name: 'Red Points',
    blurb: 'Remove counterfeits and impersonators',
    category: 'Recommended Software',
    title: 'How much do counterfeiters and impersonators skim from you?',
    intro:
      'Fake listings and copycat accounts sell your product at cut prices and siphon customers. Estimate what that theft and lost trust costs each month.',
    fields: [
      {
        id: 'fakes',
        label: 'Fake listings or impersonator accounts found per month',
        kind: 'num',
        value: 40,
        min: 0,
        max: 5000,
        step: 1,
      },
      {
        id: 'sales',
        label: 'Sales each fake makes per month',
        kind: 'num',
        value: 5,
        min: 0,
        max: 1000,
        step: 1,
      },
      {
        id: 'price',
        label: 'Your product price',
        kind: 'money',
        value: 60,
        min: 0,
        max: 10000,
        step: 5,
      },
      {
        id: 'margin',
        label: 'Your profit margin',
        kind: 'pct',
        value: 40,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'churn',
        label: 'Buyers who never return after a bad fake experience',
        hint: 'Share of fake-buyers lost as repeat customers',
        kind: 'pct',
        value: 30,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'lifetime',
        label: 'Repeat purchases a real customer makes per year',
        kind: 'num',
        value: 4,
        min: 0,
        max: 100,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const fakeSales = (v.fakes ?? 0) * (v.sales ?? 0);
      const lostMargin = fakeSales * (v.price ?? 0) * pct(v.margin ?? 0);
      const lostBuyers = fakeSales * pct(v.churn ?? 0);
      const lostRepeat =
        lostBuyers *
        (v.price ?? 0) *
        pct(v.margin ?? 0) *
        ((v.lifetime ?? 0) / 12);
      return {
        label: 'Estimated loss to counterfeits per month',
        month: lostMargin + lostRepeat,
        rows: [
          ['Fake sales diverting demand', numFmt(fakeSales)],
          ['Margin on diverted sales', `${money(lostMargin)}/mo`],
          ['Customers lost to bad fakes', numFmt(lostBuyers)],
          ['Repeat profit those customers would have brought', `${money(lostRepeat)}/mo`],
        ],
        note: 'Repeat profit is your margin on the purchases those customers would have made each year, spread per month. Unauthorised sellers also undercut your pricing, which can depress conversions across your whole catalog.',
      };
    },
    cta: {
      text: 'Red Points finds and removes counterfeits, impersonators and pirate listings across marketplaces and social, with takedowns handled for you.',
      btn: 'Request a Red Points demo',
      url: 'https://www.redpoints.com/request-demo-affiliate/?referredid=255256383275',
    },
  },
  {
    id: 'ataraxis',
    name: 'Ataraxis',
    blurb: 'Virtual staffing for US healthcare practices',
    category: 'Recommended Software',
    title: 'What are you paying for work a trained assistant could own?',
    intro:
      'Front-desk calls, scheduling, intake, billing and inbox work quietly eat owner and staff hours. Estimate what that time costs versus a dedicated virtual assistant.',
    fields: [
      {
        id: 'hours',
        label: 'Hours per week on admin and routine tasks',
        kind: 'num',
        value: 25,
        min: 0,
        max: 200,
        step: 1,
      },
      {
        id: 'rate',
        label: 'What your (or your team’s) hour is worth',
        kind: 'money',
        value: 65,
        min: 0,
        max: 2000,
        step: 5,
      },
      {
        id: 'vaCost',
        label: 'Monthly cost of a virtual assistant',
        hint: 'Published rates: $1,950 full-time (40 hrs/week), $1,100 part-time (20 hrs/week)',
        kind: 'money',
        value: 1950,
        min: 0,
        max: 20000,
        step: 50,
      },
    ],
    compute: (v, money = usd) => {
      const hoursMo = ((v.hours ?? 0) * 52) / 12;
      const timeCost = hoursMo * (v.rate ?? 0);
      const saving = timeCost - (v.vaCost ?? 0);
      return {
        label: 'Estimated monthly saving with a virtual assistant',
        includedCost: v.vaCost,
        month: saving,
        rows: [
          ['Admin hours per month', numFmt(hoursMo)],
          ['Cost of that time at your rate', `${money(timeCost)}/mo`],
          ['Virtual assistant cost', `${money(v.vaCost ?? 0)}/mo`],
          ['Net saving after the assistant', `${money(saving)}/mo`],
        ],
        note: 'The total shows the saving after the assistant’s cost. A negative value means the cost exceeds the benefit. Use only hours that can realistically be delegated. Budget for enough coverage and supervision. Time value becomes cash savings only when spending falls.',
      };
    },
    cta: {
      text: 'Ataraxis places vetted virtual assistants for US healthcare practices and growing businesses: front desk, intake, insurance verification, prior authorizations, billing, bookkeeping and admin, from $1,950 a month full-time.',
      btn: 'Hire a virtual assistant',
      url: 'https://ataraxismgmt.com/hire-virtual-assistants/?fpr=juraj-6235be',
    },
  },
  {
    id: 'synder',
    name: 'Synder',
    blurb: 'AI-driven accounting for ecommerce and SaaS',
    category: 'Save Time',
    title: 'What do late, manual books cost you in surprises and hours?',
    intro:
      'Ecommerce and SaaS businesses on manual bookkeeping find margin problems weeks late and lose hours every month. Put a number on it.',
    fields: [
      {
        id: 'revenue',
        label: 'Monthly revenue',
        kind: 'money',
        value: 150000,
        min: 0,
        max: 100000000,
        step: 5000,
      },
      {
        id: 'leak',
        label: 'Margin errors and missed deductions as a share of revenue',
        hint: 'Duplicate fees, missed COGS, unclaimed deductions',
        kind: 'pct',
        value: 1,
        min: 0,
        max: 10,
        step: 0.1,
      },
      {
        id: 'hours',
        label: 'Hours per month your team spends on books and cleanup',
        kind: 'num',
        value: 20,
        min: 0,
        max: 400,
        step: 1,
      },
      {
        id: 'rate',
        label: 'Value of that hour (yours, or bookkeeper + your oversight)',
        kind: 'money',
        value: 60,
        min: 0,
        max: 2000,
        step: 5,
      },
    ],
    compute: (v, money = usd) => {
      const leak = (v.revenue ?? 0) * pct(v.leak ?? 0);
      const labor = (v.hours ?? 0) * (v.rate ?? 0);
      return {
        label: 'Estimated cost of manual books per month',
        month: leak + labor,
        rows: [
          ['Margin errors and missed deductions', `${money(leak)}/mo`],
          ['Team hours spent on books', `${numFmt(v.hours ?? 0)} hrs/mo`],
          ['Cost of those hours', `${money(labor)}/mo`],
        ],
        note: 'Real-time books also change decisions — pricing, inventory and ad spend — which this estimate does not count.',
      };
    },
    cta: {
      text: 'Synder connects to your stores, banks and payment systems to automate ecommerce and SaaS accounting — accurate books without the manual cleanup.',
      btn: 'See Synder',
      url: 'https://partnerstack.synder.com/pivopolitickeinovacieveselychobcanov6926',
    },
  },
  {
    id: 'plai',
    name: 'PLAI',
    blurb: 'AI ads — cut ad costs, boost CTR',
    category: 'Save Money',
    title: 'What would better ad management save you?',
    intro:
      'Between agency retainers, tooling and wasted spend, managed ads carry a heavy overhead. Estimate what AI-run campaigns could save each month.',
    fields: [
      {
        id: 'spend',
        label: 'Monthly ad spend',
        kind: 'money',
        value: 25000,
        min: 0,
        max: 1000000,
        step: 500,
      },
      {
        id: 'waste',
        label: 'Spend that produces no conversions today',
        hint: 'Typical accounts find 15–30%',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 90,
        step: 1,
      },
      {
        id: 'ctrGain',
        label: 'Click-through improvement from better targeting',
        hint: 'Platform benchmarks suggest ~100% is possible',
        kind: 'pct',
        value: 50,
        min: 0,
        max: 300,
        step: 5,
      },
      {
        id: 'revenue',
        label: 'Monthly revenue from ads',
        kind: 'money',
        value: 75000,
        min: 0,
        max: 10000000,
        step: 5000,
      },
      { id: 'margin', label: 'Contribution margin on extra sales', hint: 'Share left after variable costs. Replace the illustrative 40%.', kind: 'pct', value: 40, min: 0, max: 100, step: 1 },
    ],
    compute: (v, money = usd) => {
      const wasteSaved = (v.spend ?? 0) * pct(v.waste ?? 0) * 0.6;
      const extraRev = (v.revenue ?? 0) * pct(v.ctrGain ?? 0) * 0.15;
      return {
        label: 'Potential profit change before service fees',
        month: wasteSaved + extraRev * pct(v.margin),
        rows: [
          ['Wasted spend recovered', `${money(wasteSaved)}/mo`],
          ['Extra revenue from higher CTR', `${money(extraRev)}/mo`],
        ],
        note: 'Conservative haircut: only 60% of waste is recoverable, and CTR gains translate to revenue at roughly 15%. An agency or tool retainer would reduce the saving further.',
      };
    },
    cta: {
      text: 'PLAI uses AI to plan, launch and optimise ad campaigns — cutting costs and lifting click-through rates without a big agency retainer.',
      btn: 'Try PLAI',
      url: 'https://app.plai.io/?rfsn=7874301.f07fd9',
    },
  },
  {
    id: 'datafast',
    name: 'DataFast',
    blurb: 'See which marketing channels drive your revenue',
    category: 'Get More Customers',
    title: 'How much do you spend on channels you cannot see?',
    intro:
      'Without revenue attribution, budgets drift toward whichever channel shouts loudest. Estimate what misread attribution costs you each month.',
    fields: [
      {
        id: 'spend',
        label: 'Total marketing spend per month',
        kind: 'money',
        value: 30000,
        min: 0,
        max: 1000000,
        step: 500,
      },
      {
        id: 'mismeasured',
        label: 'Spend whose true performance you cannot see',
        kind: 'pct',
        value: 35,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'wrong',
        label: 'Of that, sitting in the wrong channel',
        kind: 'pct',
        value: 30,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'roasGap',
        label: 'How much better the right channel performs',
        hint: 'ROAS of the best channel ÷ the weak one',
        kind: 'x',
        value: 2,
        min: 1,
        max: 10,
        step: 0.1,
      },
    ],
    compute: (v, money = usd) => {
      const blind = (v.spend ?? 0) * pct(v.mismeasured ?? 0);
      const wrong = blind * pct(v.wrong ?? 0);
      const gap = Math.max((v.roasGap ?? 1) - 1, 0);
      const waste = wrong * gap;
      return {
        label: 'Estimated misallocated budget per month',
        month: waste,
        rows: [
          ['Spend without clear attribution', `${money(blind)}/mo`],
          ['Of that, in the wrong channel', `${money(wrong)}/mo`],
          ['Return lost versus your best channel', `${money(waste)}/mo`],
        ],
        note: 'Based on moving the misallocated share to your best-performing channel, measured by the ROAS gap you set.',
      };
    },
    cta: {
      text: 'DataFast shows which marketing channels and campaigns actually drive revenue, so you can move budget with evidence instead of guesses.',
      btn: 'See DataFast',
      url: 'https://datafa.st/?via=juraj',
    },
  },
  {
    id: 'manyreach',
    name: 'ManyReach',
    blurb: '300,000 emails every month, for life',
    category: 'Get More Customers',
    title: 'What does pay-per-email software cost you over the years?',
    intro:
      'Most cold-email tools charge monthly per sending volume. Estimate what a pay-once, send-forever setup saves across the years you will run outreach.',
    fields: [
      {
        id: 'monthlyCost',
        label: 'Current or expected monthly cost of an email tool',
        kind: 'money',
        value: 97,
        min: 0,
        max: 5000,
        step: 10,
      },
      {
        id: 'years',
        label: 'Years you expect to run outreach',
        kind: 'num',
        value: 5,
        min: 1,
        max: 40,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const lifetime = (v.monthlyCost ?? 0) * 12 * (v.years ?? 1);
      return {
        label: 'Subscription spend a lifetime deal avoids',
        month: lifetime,
        period: 'total',
        rows: [
          ['Monthly tool cost', `${money(v.monthlyCost ?? 0)}/mo`],
          ['Over the years you set', `${money(lifetime)} total`],
        ],
        note: 'The big number is the total subscription spend a one-time lifetime deal avoids across the years you set. It is a total, not a monthly figure.',
      };
    },
    cta: {
      text: 'ManyReach gives you 300,000 emails every month, for life, on a one-time deal — no per-seat or per-volume subscriptions to renew.',
      btn: 'Get the lifetime deal',
      url: 'https://go.manyreach.com/?prtnr=juraj',
    },
  },
  {
    id: 'highlevel',
    name: 'HighLevel',
    blurb: 'All-in-one sales and marketing platform',
    category: 'Recommended Software',
    title: 'What would switching to HighLevel save?',
    intro:
      'Compare subscription costs first. Then estimate what better follow-up could add to profit.',
    fields: [
      {
        id: 'tools',
        label: 'Separate tools you pay for today',
        kind: 'num',
        value: 6,
        min: 0,
        max: 50,
        step: 1,
      },
      {
        id: 'toolCost',
        label: 'Average cost per tool per month',
        kind: 'money',
        value: 90,
        min: 0,
        max: 5000,
        step: 10,
      },
      {
        id: 'platformCost',
        label: 'What one all-in-one platform would cost you',
        hint: 'Subtracted from the stack it replaces',
        kind: 'money',
        value: 297,
        min: 0,
        max: 5000,
        step: 25,
      },
      {
        id: 'leads',
        label: 'New leads per month',
        kind: 'num',
        value: 250,
        min: 0,
        max: 20000,
        step: 10,
      },
      {
        id: 'nurtureLift',
        label: 'Relative increase in closed deals from follow-up',
        kind: 'pct',
        value: 15,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'closeRate',
        label: 'Your current close rate',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average customer value',
        kind: 'money',
        value: 800,
        min: 0,
        max: 100000,
        step: 25,
      },
      { id: 'margin', label: 'Contribution margin on extra sales', hint: 'Share left after variable costs. Replace the illustrative 40%.', kind: 'pct', value: 40, min: 0, max: 100, step: 1 },
    ],
    compute: (v, money = usd) => {
      const stackCost = (v.tools ?? 0) * (v.toolCost ?? 0);
      const platformCost = v.platformCost ?? 0;
      const savings = stackCost - platformCost;
      const wins = v.leads * pct(v.closeRate);
      const extraCloses = Math.min(v.leads - wins, wins * pct(v.nurtureLift));
      const extraRev = extraCloses * v.value;
      const contribution = extraRev * pct(v.margin);
      const gap = Math.max(0, -savings);
      const perSale = v.value * pct(v.margin);
      const required = gap === 0 ? 0 : Math.ceil(gap / perSale);
      return {
        label: 'Potential monthly profit change',
        month: savings + contribution,
        rows: [
          ['Current subscriptions', money(stackCost)],
          ['Replacement cost', money(platformCost)],
          ['Software savings', money(savings)],
          ['Additional customers per month', numFmt(extraCloses)],
          ['Potential additional revenue', money(extraRev)],
          ['Additional profit from sales', money(contribution)],
          ['Extra sales to break even', required > v.leads - wins ? 'Unreachable at this volume' : String(required)],
          ['Return on platform cost', platformCost ? numFmt((savings + contribution) * 100 / platformCost) + '%' : 'No fee'],
        ],
        note: 'Count only tools you can cancel. Include usage and retained replacement costs in the new fee. Fractional customers represent monthly averages. Break-even rounds up to whole sales.',
      };
    },
    cta: {
      text: 'HighLevel combines CRM, email, SMS, funnels, booking and reputation in one platform, so leads stop falling between tools.',
      btn: 'Try HighLevel',
      url: 'https://www.gohighlevel.com/?fp_ref=brando-gives10',
    },
  },
  {
    id: 'keap',
    name: 'Keap',
    blurb: 'CRM and marketing automation',
    category: 'Get More Customers',
    title: 'How many leads never hear from you again?',
    intro:
      'Leads that don’t buy today usually just disappear — no nurture, no reminder. Estimate the repeat revenue sitting in an unworked list.',
    fields: [
      {
        id: 'leads',
        label: 'New leads per month',
        kind: 'num',
        value: 300,
        min: 0,
        max: 20000,
        step: 10,
      },
      {
        id: 'notReady',
        label: 'Leads not ready to buy right now',
        kind: 'pct',
        value: 60,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'contacted',
        label: 'Of those, share your CRM actually follows up with',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'eventualClose',
        label: 'Share of nurtured leads who buy within a year',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average customer value',
        kind: 'money',
        value: 700,
        min: 0,
        max: 100000,
        step: 25,
      },
    ],
    compute: (v, money = usd) => {
      const later = (v.leads ?? 0) * pct(v.notReady ?? 0);
      const nurtured = later * pct(v.contacted ?? 0);
      const unworked = later - nurtured;
      const lost = unworked * pct(v.eventualClose ?? 0);
      const rev = lost * (v.value ?? 0);
      return {
        label: 'Estimated unworked lead value per month',
        month: rev,
        rows: [
          ['Leads not ready to buy now', numFmt(later)],
          ['Followed up automatically', numFmt(nurtured)],
          ['Left with no follow-up', numFmt(unworked)],
          ['Revenue those buyers represented', `${money(rev)}/mo`],
        ],
        note: 'Uses your follow-up share as-is; automation would push it toward 100%. Value shown per monthly cohort.',
      };
    },
    cta: {
      text: 'Keap’s CRM and automation follow up with every lead by email, text and task, so the ones who aren’t ready today still buy from you later.',
      btn: 'See Keap',
      url: 'https://get.keap.com/x998m0310xtl',
    },
  },
  {
    id: 'smartlead',
    name: 'Smartlead',
    blurb: 'Cold email software for teams running outbound at scale',
    category: 'Get More Customers',
    title: 'What would reliable outbound add to your pipeline?',
    intro:
      'Cold email still works when deliverability and volume hold. Estimate the meetings and revenue a proper sending setup could add each month.',
    fields: [
      {
        id: 'volume',
        label: 'Cold emails sent per month',
        kind: 'num',
        value: 20000,
        min: 0,
        max: 1000000,
        step: 1000,
      },
      {
        id: 'landed',
        label: 'Share that actually lands in the inbox',
        hint: 'Bad infrastructure can drop this under 50%',
        kind: 'pct',
        value: 70,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'reply',
        label: 'Reply rate on delivered emails',
        kind: 'pct',
        value: 4,
        min: 0,
        max: 50,
        step: 0.5,
      },
      {
        id: 'meetingRate',
        label: 'Share of replies that become booked meetings',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'closeRate',
        label: 'Meeting-to-customer close rate',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average customer value',
        kind: 'money',
        value: 1500,
        min: 0,
        max: 100000,
        step: 50,
      },
    ],
    compute: (v, money = usd) => {
      const delivered = (v.volume ?? 0) * pct(v.landed ?? 0);
      const lostToSpam = (v.volume ?? 0) - delivered;
      const meetings = delivered * pct(v.reply ?? 0) * pct(v.meetingRate ?? 0);
      const customers = meetings * pct(v.closeRate ?? 0);
      const rev = customers * (v.value ?? 0);
      const atFull =
        (v.volume ?? 0) * pct(97) * pct(v.reply ?? 0) * pct(v.meetingRate ?? 0) * pct(v.closeRate ?? 0);
      const extraRev = (atFull - customers) * (v.value ?? 0);
      return {
        label: 'Estimated outbound pipeline per month',
        month: rev,
        rows: [
          ['Emails lost to spam folders', numFmt(lostToSpam)],
          ['Meetings booked', numFmt(meetings)],
          ['New customers', numFmt(customers)],
          ['Revenue added', `${money(rev)}/mo`],
          [
            'Extra if deliverability hit 97%',
            `${money(Math.max(extraRev, 0))}/mo`,
          ],
        ],
        note: 'The big number is what your current setup books. The last row shows what near-perfect deliverability would add.',
      };
    },
    cta: {
      text: 'Smartlead runs unlimited mailboxes with automated warmup, rotation and reply management, so cold email lands in the inbox at scale.',
      btn: 'Try Smartlead',
      url: 'https://smartlead.ai/?via=juraj',
    },
  },
  {
    id: 'sendr',
    name: 'Sendr',
    blurb: 'Personalised outreach powered by buying signals',
    category: 'Get More Customers',
    title: 'What does one-size-fits-all outreach cost you in replies?',
    intro:
      'Templates get ignored. Outreach built on a real buying signal, with a personal video, gets answered. Estimate the pipeline a signal-driven sequence adds over your current reply rate.',
    fields: [
      {
        id: 'leads',
        label: 'Prospects you contact per month',
        kind: 'num',
        value: 1500,
        min: 0,
        max: 100000,
        step: 100,
      },
      {
        id: 'replyNow',
        label: 'Reply rate with your current template outreach',
        kind: 'pct',
        value: 3,
        min: 0,
        max: 50,
        step: 0.5,
      },
      {
        id: 'replyBetter',
        label: 'Reply rate with signal-based, personalised outreach',
        hint: 'Personal video and a relevant trigger usually multiply replies',
        kind: 'pct',
        value: 8,
        min: 0,
        max: 60,
        step: 0.5,
      },
      {
        id: 'meetingRate',
        label: 'Share of replies that become meetings',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'closeRate',
        label: 'Meeting-to-customer close rate',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average customer value',
        kind: 'money',
        value: 2500,
        min: 0,
        max: 200000,
        step: 50,
      },
    ],
    compute: (v) => {
      const leads = v.leads ?? 0;
      const now = leads * pct(v.replyNow ?? 0);
      const better = leads * pct(v.replyBetter ?? 0);
      const extraReplies = Math.max(better - now, 0);
      const extraMeetings = extraReplies * pct(v.meetingRate ?? 0);
      const extraCustomers = extraMeetings * pct(v.closeRate ?? 0);
      const rev = extraCustomers * (v.value ?? 0);
      return {
        label: 'Estimated extra pipeline per month from personalisation',
        month: rev,
        rows: [
          ['Replies today', numFmt(now)],
          ['Replies with personalisation', numFmt(better)],
          ['Extra meetings booked', numFmt(extraMeetings)],
          ['Extra customers', numFmt(extraCustomers)],
        ],
        note: 'Counts only the replies above your current rate, on the same list and offer. If personalisation lifts quality as well as volume, this understates it.',
      };
    },
    cta: {
      text: 'Sendr turns buying-intent signals into automated, personalised outreach with native video across email, LinkedIn and every other channel.',
      btn: 'Visit Sendr platform',
      url: 'https://sendr.cello.so/gbD8PgNDYQv',
    },
  },
  {
    id: 'modulario',
    name: 'Modulario',
    blurb: 'One system — endless digitalization possibilities',
    category: 'Save Time',
    title: 'What do paper processes and manual hand-offs cost you?',
    intro:
      'Paper forms, printed checklists and re-typing between systems slow every job down. Estimate what digitalizing them would save.',
    fields: [
      {
        id: 'staff',
        label: 'Staff touching manual or paper processes',
        kind: 'num',
        value: 10,
        min: 0,
        max: 2000,
        step: 1,
      },
      {
        id: 'hours',
        label: 'Hours per person per week on paper, re-typing and chasing',
        kind: 'num',
        value: 6,
        min: 0,
        max: 60,
        step: 1,
      },
      {
        id: 'rate',
        label: 'Cost per hour',
        kind: 'money',
        value: 40,
        min: 0,
        max: 2000,
        step: 5,
      },
      {
        id: 'delays',
        label: 'Revenue lost to slow turnaround each month',
        hint: 'Quoting, fulfillment or invoicing delayed by paper',
        kind: 'money',
        value: 2500,
        min: 0,
        max: 500000,
        step: 100,
      },
    ],
    compute: (v, money = usd) => {
      const hours = ((v.staff ?? 0) * (v.hours ?? 0) * 52) / 12;
      const labor = hours * (v.rate ?? 0);
      return {
        label: 'Estimated monthly cost of manual processes',
        month: labor + (v.delays ?? 0),
        rows: [
          ['Hours on paper and re-typing', `${numFmt(hours)} hrs/mo`],
          ['Cost of those hours', `${money(labor)}/mo`],
          ['Revenue lost to slow turnaround', `${money(v.delays ?? 0)}/mo`],
        ],
        note: 'Digital processes also cut error rates and give you an audit trail — benefits not counted here.',
      };
    },
    cta: {
      text: 'Modulario digitalizes forms, workflows and hand-offs into one system, so processes that run on paper today run on autopilot tomorrow.',
      btn: 'See Modulario',
      url: 'https://www.modulario.com/',
    },
  },
  {
    id: 'decodo',
    name: 'Decodo',
    blurb: 'All-in-one proxy and web scraping platform',
    category: 'Save Time',
    title: 'What do blocked scrapes and dirty data cost you?',
    intro:
      'Price monitoring, lead scraping and competitor tracking all break when targets block you or the data comes back dirty. Estimate that overhead.',
    fields: [
      {
        id: 'hours',
        label: 'Hours per month on scraping upkeep and cleanup',
        hint: 'Fixing blocks, CAPTCHAs, re-parsing broken pages',
        kind: 'num',
        value: 30,
        min: 0,
        max: 400,
        step: 1,
      },
      {
        id: 'rate',
        label: 'Cost of an engineering hour',
        kind: 'money',
        value: 75,
        min: 0,
        max: 2000,
        step: 5,
      },
      {
        id: 'dirty',
        label: 'Data that comes back incomplete or stale',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'decisionValue',
        label: 'Monthly decisions riding on that data',
        hint: 'Pricing, buying and outreach decisions based on it',
        kind: 'money',
        value: 20000,
        min: 0,
        max: 1000000,
        step: 500,
      },
    ],
    compute: (v, money = usd) => {
      const upkeep = (v.hours ?? 0) * (v.rate ?? 0);
      const bad = (v.decisionValue ?? 0) * pct(v.dirty ?? 0);
      return {
        label: 'Estimated cost of fragile data collection per month',
        month: upkeep + bad,
        rows: [
          ['Engineering time on upkeep', `${money(upkeep)}/mo`],
          ['Decisions made on bad data', `${money(bad)}/mo`],
        ],
        note: 'Treats the dirty-data share as decisions made at reduced quality — a conservative proxy for real mispricing and missed buys.',
      };
    },
    cta: {
      text: 'Decodo provides residential proxies and a scraping API with built-in unblocking, so your data collection just runs.',
      btn: 'See Decodo',
      url: 'https://decodo.com/?utm_medium=affiliate&utm_source=Juraj+Brandobur&promoter_id=15856303&fpr=3637892',
    },
  },
  {
    id: 'ambassador',
    name: 'Ambassador',
    blurb: 'Cut acquisition costs, recover unused incentive budgets',
    category: 'Save Money',
    title: 'What do your paid acquisitions cost versus referrals?',
    intro:
      'Referred customers cost less to win and stick around longer. Compare your blended paid acquisition against a referral program.',
    fields: [
      {
        id: 'customers',
        label: 'New customers per month',
        kind: 'num',
        value: 120,
        min: 0,
        max: 20000,
        step: 5,
      },
      {
        id: 'cac',
        label: 'Blended paid acquisition cost per customer',
        kind: 'money',
        value: 320,
        min: 0,
        max: 100000,
        step: 10,
      },
      {
        id: 'refShare',
        label: 'Share of customers you could source by referral',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'refCost',
        label: 'Referral reward plus platform cost per referred customer',
        kind: 'money',
        value: 110,
        min: 0,
        max: 10000,
        step: 10,
      },
    ],
    compute: (v, money = usd) => {
      const referred = (v.customers ?? 0) * pct(v.refShare ?? 0);
      const spendNow = referred * (v.cac ?? 0);
      const spendRef = referred * (v.refCost ?? 0);
      const saving = spendNow - spendRef;
      return {
        label: 'Estimated monthly saving from referral acquisition',
        includedCost: spendRef,
        month: saving,
        rows: [
          ['Customers moveable to referral', numFmt(referred)],
          ['What they cost through paid channels', `${money(spendNow)}/mo`],
          ['What they would cost as referrals', `${money(spendRef)}/mo`],
        ],
        note: 'Referred customers also tend to have higher lifetime value and lower churn — upside this estimate leaves out.',
      };
    },
    cta: {
      text: 'Ambassador runs your referral and advocate programs end to end — tracking, rewards and fraud checks — cutting acquisition costs versus paid ads.',
      btn: 'See Ambassador',
      url: 'http://referral.getambassador.com/6msVFj',
    },
  },
  {
    id: 'webglobe',
    name: 'Webglobe',
    blurb: 'Cheapest web hosting and domains',
    category: 'Save Money',
    title: 'What is overpriced hosting and domain renewal costing you?',
    intro:
      'Hosting and domains quietly creep upward, site by site. Estimate what a cheaper stack saves across your portfolio.',
    fields: [
      {
        id: 'sites',
        label: 'Sites and projects you run',
        kind: 'num',
        value: 6,
        min: 0,
        max: 500,
        step: 1,
      },
      {
        id: 'current',
        label: 'Average current cost per site per month',
        kind: 'money',
        value: 35,
        min: 0,
        max: 2000,
        step: 5,
      },
      {
        id: 'savings',
        label: 'Share saved on a cheaper provider',
        kind: 'pct',
        value: 40,
        min: 0,
        max: 90,
        step: 5,
      },
    ],
    compute: (v, money = usd) => {
      const now = (v.sites ?? 0) * (v.current ?? 0);
      const save = now * pct(v.savings ?? 0);
      return {
        label: 'Estimated hosting and domain savings per month',
        month: save,
        rows: [
          ['Current hosting spend', `${money(now)}/mo`],
          ['After switching to cheaper hosting', `${money(now - save)}/mo`],
        ],
        note: 'Renewal-price markups are the usual culprit — many providers double the price after year one.',
      };
    },
    cta: {
      text: 'Webglobe offers web hosting, servers and domains at some of the lowest prices around, with support included.',
      btn: 'See Webglobe hosting',
      url: 'https://webglobe.sk/?dealer=266740',
    },
  },
  {
    id: 'commissioncrowd',
    name: 'CommissionCrowd',
    blurb: 'Explore independent sales agent opportunities',
    category: 'Get More Customers',
    title: 'What markets are you not selling into for lack of feet on the ground?',
    intro:
      'Commission-only sales agents let you open territories without payroll risk. Estimate the revenue a small agent team could add.',
    fields: [
      {
        id: 'agents',
        label: 'Independent agents you could onboard',
        kind: 'num',
        value: 5,
        min: 0,
        max: 500,
        step: 1,
      },
      {
        id: 'deals',
        label: 'Deals each agent closes per month',
        kind: 'num',
        value: 2,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average deal size',
        kind: 'money',
        value: 3000,
        min: 0,
        max: 500000,
        step: 100,
      },
      {
        id: 'commission',
        label: 'Commission rate you would pay',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const deals = (v.agents ?? 0) * (v.deals ?? 0);
      const rev = deals * (v.value ?? 0);
      const comp = rev * pct(v.commission ?? 0);
      return {
        label: 'Estimated new revenue per month from agents',
        month: rev,
        rows: [
          ['Deals closed by agents', numFmt(deals)],
          ['New revenue', `${money(rev)}/mo`],
          ['Commission paid (payroll-free)', `${money(comp)}/mo`],
        ],
        note: 'Agents are paid only on results, so the commission is the entire fixed cost of this channel.',
      };
    },
    cta: {
      text: 'CommissionCrowd connects companies with vetted independent sales agents worldwide — you pay only commission on closed deals.',
      btn: 'Explore CommissionCrowd',
      url: 'https://www.commissioncrowd.com/?ref=jurajbrandobur3',
    },
  },
  {
    id: 'flowlu',
    name: 'Flowlu',
    blurb: 'Project management and CRM in one platform',
    category: 'Save Time',
    title: 'What does tool sprawl and lost hand-offs cost your team?',
    intro:
      'Work that lives in five tools leaks at every hand-off. Estimate what consolidated PM plus CRM could save a small team each month.',
    fields: [
      {
        id: 'seats',
        label: 'Team members needing tools',
        kind: 'num',
        value: 8,
        min: 0,
        max: 2000,
        step: 1,
      },
      {
        id: 'seatsCost',
        label: 'Current software cost per seat per month',
        hint: 'PM tool + CRM + notes + time tracking combined',
        kind: 'money',
        value: 55,
        min: 0,
        max: 2000,
        step: 5,
      },
      {
        id: 'tasks',
        label: 'Tasks and deals in flight per month',
        kind: 'num',
        value: 400,
        min: 0,
        max: 50000,
        step: 10,
      },
      {
        id: 'dropped',
        label: 'Share dropped or duplicated between tools',
        kind: 'pct',
        value: 8,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'rework',
        label: 'Cost to redo or chase a dropped item',
        kind: 'money',
        value: 90,
        min: 0,
        max: 10000,
        step: 10,
      },
    ],
    compute: (v, money = usd) => {
      const stack = (v.seats ?? 0) * (v.seatsCost ?? 0);
      const rework = (v.tasks ?? 0) * pct(v.dropped ?? 0) * (v.rework ?? 0);
      return {
        label: 'Estimated monthly cost of disconnected tools',
        month: stack + rework,
        rows: [
          ['Software spend today', `${money(stack)}/mo`],
          [
            'Items dropped or duplicated',
            numFmt((v.tasks ?? 0) * pct(v.dropped ?? 0)),
          ],
          ['Rework and chasing cost', `${money(rework)}/mo`],
        ],
        note: 'One connected system removes most of the rework and usually lowers the seat cost at the same time.',
      };
    },
    cta: {
      text: 'Flowlu combines projects, tasks, CRM, invoicing and finance in one platform, so work stops falling between systems.',
      btn: 'Try Flowlu',
      url: 'https://www.flowlu.com/?fpr=juraj-4ffd03',
    },
  },
  {
    id: 'odoo',
    name: 'Odoo',
    blurb: 'Open source ERP and CRM',
    category: 'Save Time',
    title: 'How much is running your business on spreadsheets costing?',
    intro:
      'ERP feels expensive until you price the spreadsheet errors, stock mistakes and manual re-entry they cause. Estimate your spreadsheet tax.',
    fields: [
      {
        id: 'staff',
        label: 'Staff re-entering or reconciling data',
        kind: 'num',
        value: 4,
        min: 0,
        max: 500,
        step: 1,
      },
      {
        id: 'hours',
        label: 'Hours per person per week on spreadsheet work',
        kind: 'num',
        value: 8,
        min: 0,
        max: 60,
        step: 1,
      },
      {
        id: 'rate',
        label: 'Fully-loaded cost per hour',
        kind: 'money',
        value: 45,
        min: 0,
        max: 2000,
        step: 5,
      },
      {
        id: 'errors',
        label: 'Costly spreadsheet errors per month',
        hint: 'Stock-outs, wrong invoices, double orders',
        kind: 'num',
        value: 6,
        min: 0,
        max: 500,
        step: 1,
      },
      {
        id: 'errorCost',
        label: 'Average cost of an error',
        kind: 'money',
        value: 400,
        min: 0,
        max: 100000,
        step: 50,
      },
    ],
    compute: (v, money = usd) => {
      const hours = ((v.staff ?? 0) * (v.hours ?? 0) * 52) / 12;
      const labor = hours * (v.rate ?? 0);
      const errors = (v.errors ?? 0) * (v.errorCost ?? 0);
      return {
        label: 'Estimated spreadsheet tax per month',
        month: labor + errors,
        rows: [
          ['Hours spent on spreadsheets', `${numFmt(hours)} hrs/mo`],
          ['Cost of those hours', `${money(labor)}/mo`],
          ['Costly errors', `${money(errors)}/mo`],
        ],
        note: 'An integrated ERP removes the re-entry and catches most of these errors automatically.',
      };
    },
    cta: {
      text: 'Odoo gives you open source ERP — inventory, sales, accounting, CRM and more in one integrated system, priced per app, not per headache.',
      btn: 'Explore Odoo',
      url: 'https://www.odoo.com/r/aff-sales0',
    },
  },
  {
    id: 'whitepress',
    name: 'WhitePress',
    blurb: 'Content marketing platform',
    category: 'Get More Customers',
    title: 'What are the mentions and links you never earn worth?',
    intro:
      'Published articles and brand mentions build rankings that compound. Estimate the value of the content placement you are missing each month.',
    fields: [
      {
        id: 'articles',
        label: 'Articles or placements you could publish per month',
        kind: 'num',
        value: 6,
        min: 0,
        max: 500,
        step: 1,
      },
      {
        id: 'placementValue',
        label: 'Typical value of a placement',
        hint: 'Comparable agency cost per published article with a link',
        kind: 'money',
        value: 350,
        min: 0,
        max: 50000,
        step: 25,
      },
      {
        id: 'trafficValue',
        label: 'Monthly traffic value once rankings build',
        hint: 'Visits you would otherwise buy',
        kind: 'money',
        value: 4000,
        min: 0,
        max: 500000,
        step: 100,
      },
    ],
    compute: (v, money = usd) => {
      const placements = (v.articles ?? 0) * (v.placementValue ?? 0);
      return {
        label: 'Estimated content opportunity value per month',
        month: placements + (v.trafficValue ?? 0),
        rows: [
          ['Placement value forgone', `${money(placements)}/mo`],
          ['Traffic value forgone', `${money(v.trafficValue ?? 0)}/mo`],
        ],
        note: 'Links and mentions keep working after publication — this counts the monthly build-up, not the compounding total.',
      };
    },
    cta: {
      text: 'WhitePress lets you order and manage published articles, PR placements and links across thousands of outlets from one dashboard.',
      btn: 'See WhitePress',
      url: 'https://www.whitepress.com/d84ve',
    },
  },
  {
    id: 'pingenerator',
    name: 'Pin Generator',
    blurb: 'Pinterest pins for ecommerce, blogs and affiliates',
    category: 'Get More Customers',
    title: 'How much Pinterest traffic are you not creating?',
    intro:
      'Pins keep sending buyers for months after a few minutes of work. Estimate the traffic and sales a consistent pin pipeline could add.',
    fields: [
      {
        id: 'products',
        label: 'Products or posts to promote',
        kind: 'num',
        value: 100,
        min: 0,
        max: 100000,
        step: 5,
      },
      {
        id: 'pins',
        label: 'Pins created per item per month',
        kind: 'num',
        value: 3,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'visits',
        label: 'Monthly visits once pins mature',
        kind: 'num',
        value: 3000,
        min: 0,
        max: 1000000,
        step: 100,
      },
      {
        id: 'conv',
        label: 'Visit-to-sale conversion rate',
        kind: 'pct',
        value: 2,
        min: 0,
        max: 100,
        step: 0.5,
      },
      {
        id: 'value',
        label: 'Average order value',
        kind: 'money',
        value: 55,
        min: 0,
        max: 10000,
        step: 5,
      },
    ],
    compute: (v, money = usd) => {
      const pins = (v.products ?? 0) * (v.pins ?? 0);
      const sales = (v.visits ?? 0) * pct(v.conv ?? 0);
      const rev = sales * (v.value ?? 0);
      return {
        label: 'Estimated Pinterest opportunity per month',
        month: rev,
        rows: [
          ['Pins you could be publishing', numFmt(pins)],
          ['Store visits from Pinterest', numFmt(v.visits ?? 0)],
          ['Sales from those visits', numFmt(sales)],
          ['Revenue from those sales', `${money(rev)}/mo`],
        ],
        note: 'Unlike social posts, pins keep driving traffic for months — the steady state is worth far more than month one.',
      };
    },
    cta: {
      text: 'Pin Generator turns your product pages into dozens of scheduled, on-brand pins automatically, so Pinterest runs without a designer.',
      btn: 'Try Pin Generator',
      url: 'https://pingenerator.com/?pgref=brando',
    },
  },
  {
    id: 'bundle',
    name: 'bundle.social',
    blurb: 'Unified social media API built for developers',
    category: 'Save Time',
    title: 'What does building social posting in-house really cost?',
    intro:
      'Every network has its own API, auth flow and breaking change. Estimate the engineering cost of maintaining social posting yourself.',
    fields: [
      {
        id: 'networks',
        label: 'Social networks you must support',
        kind: 'num',
        value: 5,
        min: 0,
        max: 20,
        step: 1,
      },
      {
        id: 'buildHours',
        label: 'Engineering hours to build and maintain each integration',
        hint: 'Initial build plus ongoing breakage, per network, per month',
        kind: 'num',
        value: 12,
        min: 0,
        max: 400,
        step: 1,
      },
      {
        id: 'rate',
        label: 'Engineering cost per hour',
        kind: 'money',
        value: 90,
        min: 0,
        max: 2000,
        step: 5,
      },
    ],
    compute: (v, money = usd) => {
      const hours = (v.networks ?? 0) * (v.buildHours ?? 0);
      const cost = hours * (v.rate ?? 0);
      return {
        label: 'Estimated in-house social integration cost per month',
        month: cost,
        rows: [
          ['Engineering hours per month', numFmt(hours)],
          ['Cost of those hours', `${money(cost)}/mo`],
        ],
        note: 'One API across every network removes the build and the maintenance treadmill.',
      };
    },
    cta: {
      text: 'bundle.social gives developers one API to post, schedule and fetch across every major social network — no per-platform integrations to maintain.',
      btn: 'See bundle.social',
      url: 'https://bundle.social/',
    },
  },
  {
    id: 'lumrid',
    name: 'Lumrid',
    blurb: 'The unlimited bulk email verifier',
    category: 'Get More Customers',
    title: 'What does sending to a dirty list cost you?',
    intro:
      'Bounced emails wreck deliverability, and per-contact verification pricing makes teams skip it. Estimate what unverified sending costs you.',
    fields: [
      {
        id: 'volume',
        label: 'Emails sent per month',
        kind: 'num',
        value: 20000,
        min: 0,
        max: 1000000,
        step: 1000,
      },
      {
        id: 'bounce',
        label: 'Bounce rate without verification',
        kind: 'pct',
        value: 8,
        min: 0,
        max: 100,
        step: 0.5,
      },
      {
        id: 'reputation',
        label: 'Deliverability lost across your whole list',
        hint: 'Bounces above 2-3% start getting all your mail filtered',
        kind: 'pct',
        value: 15,
        min: 0,
        max: 90,
        step: 5,
      },
      {
        id: 'reply',
        label: 'Reply rate on delivered emails',
        kind: 'pct',
        value: 4,
        min: 0,
        max: 50,
        step: 0.5,
      },
      {
        id: 'value',
        label: 'Value of a positive reply',
        kind: 'money',
        value: 220,
        min: 0,
        max: 10000,
        step: 10,
      },
    ],
    compute: (v, money = usd) => {
      const sent = v.volume ?? 0;
      const bounces = sent * pct(v.bounce ?? 0);
      const delivered = sent - bounces;
      const lostReach = delivered * pct(v.reputation ?? 0);
      const lostReplies =
        (bounces + lostReach) * pct(v.reply ?? 0) * (v.value ?? 0);
      return {
        label: 'Estimated monthly cost of an unverified list',
        month: lostReplies,
        rows: [
          ['Bounced emails', numFmt(bounces)],
          ['Emails filtered from reputation damage', numFmt(lostReach)],
          ['Replies lost to all of it', `${money(lostReplies)}/mo`],
        ],
        note: 'Assumes bounces plus reputation loss would otherwise have produced replies at your normal rate.',
      };
    },
    cta: {
      text: 'Lumrid verifies email lists in bulk with unlimited volume, so you clean every list before sending without per-contact fees.',
      btn: 'Try Lumrid',
      url: 'http://lumrid.com/',
    },
  },
  {
    id: 'dropship',
    name: 'Dropship.io',
    blurb: 'Discover winning products to sell',
    category: 'Get More Customers',
    title: 'What does betting on the wrong product cost you?',
    intro:
      'Inventory, ads and months of work ride on picking products that sell. Estimate what product research saves versus guesswork.',
    fields: [
      {
        id: 'bets',
        label: 'Products you launch per year',
        kind: 'num',
        value: 6,
        min: 0,
        max: 200,
        step: 1,
      },
      {
        id: 'missRate',
        label: 'Share that flop without proper research',
        kind: 'pct',
        value: 60,
        min: 0,
        max: 100,
        step: 5,
      },
      {
        id: 'researchLift',
        label: 'Flops avoided with data-backed research',
        kind: 'pct',
        value: 50,
        min: 0,
        max: 100,
        step: 5,
      },
      {
        id: 'loss',
        label: 'Average loss per flopped product',
        hint: 'Inventory, ads and time already spent',
        kind: 'money',
        value: 3000,
        min: 0,
        max: 200000,
        step: 100,
      },
    ],
    compute: (v, money = usd) => {
      const flops =
        (v.bets ?? 0) * pct(v.missRate ?? 0) * pct(v.researchLift ?? 0);
      const saving = flops * (v.loss ?? 0);
      return {
        label: 'Estimated yearly saving from product research',
        month: saving,
        period: 'year',
        rows: [
          ['Flops avoided per year', numFmt(flops)],
          ['Loss avoided per flop', `${money(v.loss ?? 0)}`],
        ],
        note: 'The big number is a yearly total, not monthly. It counts avoided losses only — winning products found through research add on top.',
      };
    },
    cta: {
      text: 'Dropship.io tracks sales, traffic and ad data across millions of stores, so you pick winning products with evidence instead of hunches.',
      btn: 'Discover winning products',
      url: 'https://dropship.io/?fpr=juraj-13',
    },
  },
  {
    id: 'apollo',
    name: 'Apollo',
    blurb: 'Prospecting data, sequences and dialer in one seat',
    category: 'Get More Customers',
    title: 'What do your reps spend finding leads by hand?',
    intro:
      'Apollo puts a 240M-contact database, sequences, a dialer and a CRM in one seat. Price the hours your team spends building lists by hand against the plan that replaces them.',
    fields: [
      {
        id: 'reps',
        label: 'Reps doing their own prospecting',
        kind: 'num',
        value: 5,
        min: 1,
        max: 500,
        step: 1,
      },
      {
        id: 'hours',
        label: 'Hours a week each rep spends finding contacts',
        hint: 'Searching LinkedIn, guessing emails, cleaning spreadsheets',
        kind: 'num',
        value: 6,
        min: 0,
        max: 40,
        step: 0.5,
      },
      {
        id: 'rate',
        label: 'Fully loaded cost per rep hour',
        kind: 'money',
        value: 40,
        min: 5,
        max: 400,
        step: 5,
      },
      {
        id: 'auto',
        label: 'Share of that research the database and AI replace',
        kind: 'pct',
        value: 60,
        min: 0,
        max: 100,
        step: 5,
      },
      {
        id: 'seat',
        label: 'Apollo price per seat',
        hint: 'Basic $49 or Professional $79 per seat/month, billed annually',
        kind: 'money',
        value: 49,
        min: 0,
        max: 500,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const reps = v.reps ?? 0;
      const hoursSaved = reps * (v.hours ?? 0) * pct(v.auto ?? 0);
      const monthlyHours = hoursSaved * 4.33;
      const value = monthlyHours * (v.rate ?? 0);
      const cost = reps * (v.seat ?? 0);
      const net = value - cost;
      return {
        label: 'Prospecting time Apollo gives back, after the seats',
        includedCost: cost,
        month: net,
        rows: [
          ['Hours saved per week', numFmt(hoursSaved)],
          ['Value of those hours', `${money(value)}/mo`],
          ['Apollo seats', `${money(cost)}/mo`],
          ['Net of the subscription', `${money(net)}/mo`],
        ],
        note:
          'Hours are valued at the rate you enter, so the figure is time recovered rather than cash booked. Apollo lists Free at $0 with 900 credits per seat a year, Basic at $49 and Professional at $79 per seat per month billed annually, with 30,000 and 48,000 credits per seat a year granted upfront.',
      };
    },
    cta: {
      text: 'Apollo keeps the contact database, sequences, dialer and CRM in one seat, so reps prospect and follow up without stitching three tools together.',
      btn: 'Try Apollo free',
      url: 'https://get.apollo.io/pivopolitickeinovacieveselychobcanov6926',
    },
  },
  {
    id: 'seamless',
    name: 'Seamless.AI',
    blurb: 'Verified emails and direct dials while you browse',
    category: 'Get More Customers',
    title: 'What does manual contact research cost before a list exists?',
    intro:
      'Seamless.AI fills in emails, mobile numbers and company details in real time from the page you are on. Seamless quotes pricing per team, so enter the figure from your quote and see what the hours it saves are worth.',
    fields: [
      {
        id: 'reps',
        label: 'Reps doing their own prospecting',
        kind: 'num',
        value: 5,
        min: 1,
        max: 500,
        step: 1,
      },
      {
        id: 'hours',
        label: 'Hours a week each rep spends finding contacts',
        hint: 'Opening profiles, checking emails, copying numbers into a sheet',
        kind: 'num',
        value: 6,
        min: 0,
        max: 40,
        step: 0.5,
      },
      {
        id: 'rate',
        label: 'Fully loaded cost per rep hour',
        kind: 'money',
        value: 40,
        min: 5,
        max: 400,
        step: 5,
      },
      {
        id: 'auto',
        label: 'Share of that research Seamless replaces',
        kind: 'pct',
        value: 65,
        min: 0,
        max: 100,
        step: 5,
      },
      {
        id: 'contacts',
        label: 'Verified contacts you need per month',
        kind: 'num',
        value: 3000,
        min: 0,
        max: 500000,
        step: 100,
      },
      {
        id: 'quote',
        label: 'Monthly price in your Seamless quote',
        hint: 'Seamless publishes no list price; use the figure you were quoted',
        kind: 'money',
        value: 500,
        min: 0,
        max: 50000,
        step: 50,
      },
    ],
    compute: (v, money = usd) => {
      const reps = v.reps ?? 0;
      const hoursSaved = reps * (v.hours ?? 0) * pct(v.auto ?? 0);
      const monthlyHours = hoursSaved * 4.33;
      const value = monthlyHours * (v.rate ?? 0);
      const quote = v.quote ?? 0;
      const contacts = v.contacts ?? 0;
      const perContact = contacts > 0 ? quote / contacts : 0;
      return {
        label: 'Prospecting time Seamless gives back, after the quote',
        includedCost: quote,
        month: value - quote,
        rows: [
          ['Hours saved per week', numFmt(hoursSaved)],
          ['Value of those hours', `${money(value)}/mo`],
          ['Your quoted plan', `${money(quote)}/mo`],
          ['Cost per verified contact', contacts > 0 ? money(perContact) : 'Set contacts'],
        ],
        note:
          'The saving is time recovered at the hourly rate you enter, minus your quote. Seamless lists no prices: its pricing page asks for a quote covering unlimited users, bulk credits, buyer intent and enrichment, so the plan cost here is your own number.',
      };
    },
    cta: {
      text: 'Seamless.AI returns verified emails, mobile numbers and company data in real time, with a Chrome extension and CRM sync, so reps stop researching by hand.',
      btn: 'Try Seamless.AI free',
      url: 'https://get.seamless.ai/xr3cenoudmjv',
    },
  },
  {
    id: 'sendburg',
    name: 'Sendburg',
    blurb: 'Verified contact data priced per credit',
    category: 'Get More Customers',
    title: 'What does your contact database cost per usable email?',
    intro:
      'Legacy data plans charge per seat whatever the data quality turns out to be. Sendburg charges one credit per verified email and refunds it when an address bounces. Price your current source against that.',
    fields: [
      {
        id: 'contacts',
        label: 'Verified contacts you need per month',
        kind: 'num',
        value: 20000,
        min: 0,
        max: 500000,
        step: 500,
      },
      {
        id: 'currentCost',
        label: 'What you pay for contact data today',
        hint: 'Per month, across every seat',
        kind: 'money',
        value: 1500,
        min: 0,
        max: 100000,
        step: 50,
      },
      {
        id: 'bounce',
        label: 'Share of those contacts that bounce or are wrong',
        hint: 'Unverified databases commonly run 15-30%',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 80,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const contacts = v.contacts ?? 0;
      const currentCost = v.currentCost ?? 0;
      const usable = contacts * (1 - pct(v.bounce ?? 0));
      const plan =
        contacts <= 10000
          ? { name: 'Free', cost: 0 }
          : contacts <= 25000
            ? { name: 'Growth', cost: 29 }
            : { name: 'Scale', cost: 88 };
      const perThousandNow = usable > 0 ? currentCost / (usable / 1000) : 0;
      const perThousandThen = contacts > 0 ? plan.cost / (contacts / 1000) : 0;
      return {
        label: 'Saved per month on contact data',
        includedCost: plan.cost,
        month: currentCost - plan.cost,
        rows: [
          ['Usable contacts from your current source', numFmt(usable)],
          ['Per 1,000 usable today', money(perThousandNow)],
          ['Sendburg ' + plan.name + ' plan', `${money(plan.cost)}/mo`],
          [
            'Per 1,000 after',
            contacts > 0 ? money(perThousandThen) : 'Set contacts',
          ],
        ],
        note:
          'Free gives 10,000 credits a month, Growth 25,000 at $29 and Scale 50,000 at $88 per month billed annually; more than that is a quoted plan. One credit unlocks one verified email and a bounced address refunds the credit.',
      };
    },
    cta: {
      text: 'Sendburg checks every email live before you spend a credit, refunds bounces, and gives 10,000 verified contacts a month free.',
      btn: 'Start free with Sendburg',
      url: 'https://app.send-burg.com/login?ref=9R8ESQ5F',
    },
  },
  {
    id: 'dealify',
    name: 'Dealify',
    blurb: 'One-time software deals, checked against list price',
    category: 'Save Money',
    title: 'What is a one-time software deal actually saving you?',
    intro:
      'Dealify sells software for a single payment instead of a subscription. A deal is only worth it at the right price, so put the list price, the deal price and your own monthly alternative side by side.',
    fields: [
      {
        id: 'regular',
        label: 'What the same plan costs at list price',
        hint: 'The regular price shown on the deal page',
        kind: 'money',
        value: 840,
        min: 0,
        max: 100000,
        step: 10,
      },
      {
        id: 'deal',
        label: 'The one-time Dealify price',
        kind: 'money',
        value: 249,
        min: 0,
        max: 100000,
        step: 10,
      },
      {
        id: 'monthly',
        label: 'What you would pay per month for a subscription instead',
        hint: 'Leave at 0 if the tool only sells one-time',
        kind: 'money',
        value: 49,
        min: 0,
        max: 5000,
        step: 5,
      },
      {
        id: 'months',
        label: 'Months you expect to keep using it',
        kind: 'num',
        value: 24,
        min: 1,
        max: 120,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const regular = v.regular ?? 0;
      const deal = v.deal ?? 0;
      const monthly = v.monthly ?? 0;
      const months = v.months ?? 1;
      const off = regular - deal;
      const offPct = regular > 0 ? (off / regular) * 100 : 0;
      const subCost = monthly * months;
      const breakEven = monthly > 0 ? deal / monthly : 0;
      return {
        label: 'Saved against the list price',
        includedCost: deal,
        month: off,
        period: 'total',
        rows: [
          ['Discount off list', regular > 0 ? `${numFmt(offPct)}%` : 'Set list price'],
          [
            'Subscription for ' + numFmt(months) + ' months',
            monthly > 0 ? `${money(subCost)} total` : 'No monthly option',
          ],
          [
            'Paying once vs monthly',
            monthly > 0 ? `${money(subCost - deal)} total` : 'Not comparable',
          ],
          ['Break-even', monthly > 0 ? `${numFmt(breakEven)} months` : 'Pays off at once'],
        ],
        note:
          'The big number is a one-time amount, not a monthly saving. It is the list price minus the deal price for the same plan; the monthly rows only apply where the vendor also sells a subscription, and seats, support and update terms differ by deal.',
      };
    },
    cta: {
      text: 'Dealify lists one-time deals on AI, marketing, SEO and business software, each checked against the vendor list price, with a 30-day money-back guarantee.',
      btn: 'Browse the deals',
      url: 'https://dealify.com/?ref=juraj_brandobur',
    },
  },
];
