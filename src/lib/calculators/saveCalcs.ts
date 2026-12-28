import { money as usd, numFmt, pct, type CalcDef } from './types';

export const saveCalcs: CalcDef[] = [
  {
    id: 'wise',
    name: 'Wise',
    blurb: 'What the bank markup costs on international payments',
    category: 'Save Money',
    title: 'How much does your bank hide in the exchange rate?',
    intro:
      'A bank rarely shows an FX fee. It sits in the gap between the mid-market rate and the rate you are actually given. Estimate what that gap costs you against a fee you can see.',
    fields: [
      {
        id: 'volume',
        label: 'International payments you send per year',
        kind: 'money',
        value: 250000,
        min: 0,
        max: 50000000,
        step: 1000,
      },
      {
        id: 'bankMarkup',
        label: 'Markup your bank hides in the rate',
        hint: 'Commonly 2-3% on cards and transfers',
        kind: 'pct',
        value: 2.5,
        min: 0.5,
        max: 6,
        step: 0.1,
      },
      {
        id: 'wiseFee',
        label: 'Wise fee on your route',
        hint: 'Wise advertises fees from 0.23%',
        kind: 'pct',
        value: 0.6,
        min: 0.23,
        max: 3,
        step: 0.05,
      },
    ],
    compute: (v, money = usd) => {
      const volume = v.volume ?? 0;
      const bankCost = volume * pct(v.bankMarkup ?? 0);
      const wiseCost = volume * pct(v.wiseFee ?? 0);
      const saving = bankCost - wiseCost;
      return {
        label: 'Saved per year on international payments',
        includedCost: wiseCost,
        month: saving,
        period: 'year',
        rows: [
          ['Bank markup cost', `${money(bankCost)}/yr`],
          ['Wise fee cost', `${money(wiseCost)}/yr`],
          ['Saving per month', `${money(saving / 12)}/mo`],
        ],
        note:
          'Banks rarely itemise the FX fee, so it is estimated from the markup you enter. Wise publishes its fee up front; the exact rate depends on the currency route and payment method.',
      };
    },
    cta: {
      text: 'Wise converts at the mid-market rate with the fee shown before you send, instead of hiding a markup in the exchange rate.',
      btn: 'Open a Wise business account',
      url: 'https://wise.com/invite/ath/jurajb101',
    },
  },
  {
    id: 'systeme',
    name: 'Systeme.io',
    blurb: 'Funnels, email and courses in one bill',
    category: 'Save Money',
    title: 'What do three separate tools cost versus one?',
    intro:
      'Funnels, email and course hosting are usually three subscriptions. systeme.io runs all three from one account, free to 2,000 contacts.',
    fields: [
      {
        id: 'contacts',
        label: 'Contacts on your list',
        kind: 'num',
        value: 2000,
        min: 0,
        max: 500000,
        step: 100,
      },
      {
        id: 'currentSpend',
        label: 'What you pay now for funnels, email and courses',
        hint: 'ClickFunnels $97 + Mailchimp $20 + Teachable $39',
        kind: 'money',
        value: 156,
        min: 0,
        max: 5000,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const contacts = v.contacts ?? 0;
      const current = v.currentSpend ?? 0;
      const plan =
        contacts <= 2000 ? 0 : contacts <= 5000 ? 17 : contacts <= 10000 ? 47 : 97;
      const planName =
        plan === 0
          ? 'Free'
          : plan === 17
            ? 'Startup'
            : plan === 47
              ? 'Webinar'
              : 'Unlimited';
      const saving = current - plan;
      return {
        label: 'Saved per month on your funnel stack',
        includedCost: plan,
        month: saving,
        rows: [
          ['Plan you would need', `${planName} (${money(plan)}/mo)`],
          ['Your current stack', `${money(current)}/mo`],
          ['Saving per year', `${money(saving * 12)}/yr`],
        ],
        note:
          'Every plan includes unlimited email sends and 0% transaction fees; the limits are contacts, funnels and courses. Free covers 2,000 contacts, Startup 5,000, Webinar 10,000.',
      };
    },
    cta: {
      text: 'systeme.io puts funnels, email and course hosting in one account: free to 2,000 contacts, then $17 a month.',
      btn: 'Start free on systeme.io',
      url: 'https://systeme.io/?sa=sa004475317845315af7993eab299ca9e26d2888c2',
    },
  },
  {
    id: 'metricool',
    name: 'Metricool',
    blurb: 'Social scheduling priced by brand, not seat',
    category: 'Save Money',
    title: 'What do you pay per brand just to schedule posts?',
    intro:
      'Schedulers usually charge per seat. Metricool charges by brand: free to start, then $20 for 5 brands and up.',
    fields: [
      {
        id: 'brands',
        label: 'Brands or client accounts you manage',
        kind: 'num',
        value: 5,
        min: 1,
        max: 200,
        step: 1,
      },
      {
        id: 'currentSpend',
        label: 'What you pay now for scheduling and analytics',
        kind: 'money',
        value: 99,
        min: 0,
        max: 5000,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const brands = v.brands ?? 0;
      const current = v.currentSpend ?? 0;
      const plan =
        brands <= 1
          ? 0
          : brands <= 5
            ? 20
            : brands <= 10
              ? 36
              : brands <= 15
                ? 53
                : brands <= 25
                  ? 85
                  : 159;
      const saving = current - plan;
      return {
        label: 'Saved per month on social scheduling',
        includedCost: plan,
        month: saving,
        rows: [
          ['Metricool plan', `${money(plan)}/mo`],
          ['Brands covered', numFmt(brands)],
          ['Saving per year', `${money(saving * 12)}/yr`],
        ],
        note:
          'Plans are priced by brands: free to start, $20 for 5, $36 for 10, $53 for 15, $85 for 25 and $159 for 50. Above 50 brands the price is quoted.',
      };
    },
    cta: {
      text: 'Metricool schedules posts and reports on every brand from one dashboard, priced by brand instead of per seat.',
      btn: 'Try Metricool free',
      url: 'https://my.mtr.cool/NEMGNE',
    },
  },
  {
    id: 'getresponse',
    name: 'GetResponse',
    blurb: 'Unlimited sends at a list-size price',
    category: 'Save Money',
    title: 'What does email cost at your list size?',
    intro:
      'Email platforms charge by list size, and some also cap sends. GetResponse starts at $19 a month for 1,000 subscribers with unlimited messages.',
    fields: [
      {
        id: 'contacts',
        label: 'Subscribers on your list',
        kind: 'num',
        value: 2500,
        min: 0,
        max: 500000,
        step: 100,
      },
      {
        id: 'currentSpend',
        label: 'What you pay now for email marketing',
        kind: 'money',
        value: 60,
        min: 0,
        max: 5000,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const contacts = v.contacts ?? 0;
      const current = v.currentSpend ?? 0;
      const estimate = Math.max(19, 19 * (contacts / 1000));
      const saving = current - estimate;
      return {
        label: 'Saved per month on email marketing',
        includedCost: estimate,
        month: saving,
        rows: [
          ['GetResponse estimate', `${money(estimate)}/mo`],
          ['Subscribers', numFmt(contacts)],
          ['Saving per year', `${money(saving * 12)}/yr`],
        ],
        note:
          'GetResponse publishes $19/month for 1,000 subscribers with unlimited sends and quotes larger lists in brackets. This estimate scales that rate, so confirm your bracket on their pricing page.',
      };
    },
    cta: {
      text: 'GetResponse sends unlimited emails to 1,000 subscribers from $19 a month, with landing pages and automation in the same account.',
      btn: 'Start a GetResponse trial',
      url: 'https://www.getresponse.com?a=3JVk3YJ6Dg',
    },
  },
  {
    id: 'phantombuster',
    name: 'PhantomBuster',
    blurb: 'Lead research as automations, not hours',
    category: 'Save Money',
    title: 'What does manual lead research cost you?',
    intro:
      'Finding and checking leads by hand is paid for in hours. PhantomBuster runs the same work as ready-made automations, free to start and $56 a month for the Start plan.',
    fields: [
      {
        id: 'hours',
        label: 'Hours a week spent finding and checking leads',
        kind: 'num',
        value: 10,
        min: 0,
        max: 200,
        step: 1,
      },
      {
        id: 'rate',
        label: 'What an hour of that work costs you',
        kind: 'money',
        value: 25,
        min: 0,
        max: 500,
        step: 1,
      },
      {
        id: 'plan',
        label: 'PhantomBuster plan',
        hint: 'Free to start; Start is $56/mo',
        kind: 'money',
        value: 56,
        min: 0,
        max: 2000,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const labor = (v.hours ?? 0) * 4.33 * (v.rate ?? 0);
      const plan = v.plan ?? 0;
      const saving = labor - plan;
      return {
        label: 'Saved per month on lead research',
        includedCost: plan,
        month: saving,
        rows: [
          ['Manual research cost', `${money(labor)}/mo`],
          ['Tool cost', `${money(plan)}/mo`],
          ['Saving per year', `${money(saving * 12)}/yr`],
        ],
        note:
          'The free plan covers 5 automation slots, 2 hours of execution and 50 email credits. The saving is the researcher time replaced, valued at the hourly cost you enter.',
      };
    },
    cta: {
      text: 'PhantomBuster turns lead sourcing and enrichment into automations you can run on a schedule, instead of paying for the hours by hand.',
      btn: 'Try PhantomBuster free',
      url: 'https://phantombuster.com?deal=juraj74',
    },
  },
  {
    id: 'boast',
    name: 'Boast',
    blurb: 'Video testimonials without a production crew',
    category: 'Save Money',
    title: 'What do produced testimonial videos cost per year?',
    intro:
      'Agencies quote testimonial videos per finished piece. Boast collects them from customers by phone, with captions and widgets, from $50 a month.',
    fields: [
      {
        id: 'videos',
        label: 'Testimonial videos you need per year',
        kind: 'num',
        value: 6,
        min: 0,
        max: 200,
        step: 1,
      },
      {
        id: 'agency',
        label: 'Agency price per testimonial video',
        kind: 'money',
        value: 1500,
        min: 0,
        max: 20000,
        step: 100,
      },
      {
        id: 'plan',
        label: 'Boast plan per month',
        hint: 'Plans start at $50/mo',
        kind: 'money',
        value: 50,
        min: 0,
        max: 500,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const agencyCost = (v.videos ?? 0) * (v.agency ?? 0);
      const toolCost = (v.plan ?? 0) * 12;
      const saving = agencyCost - toolCost;
      return {
        label: 'Saved per year on testimonial videos',
        includedCost: toolCost,
        month: saving,
        period: 'year',
        rows: [
          ['Agency production', `${money(agencyCost)}/yr`],
          ['Boast', `${money(toolCost)}/yr`],
          ['Videos covered', numFmt(v.videos ?? 0)],
        ],
        note:
          'Boast plans start at $50/mo and include collection, captions and display widgets. Agency quotes are usually per finished video, which is what the comparison uses.',
      };
    },
    cta: {
      text: 'Boast collects video, photo and text testimonials from customers on their phones, with captions and widgets, from $50 a month.',
      btn: 'Start with Boast',
      url: 'https://boast.io?via=juraj49',
    },
  },
  {
    id: 'flowii',
    name: 'FLOWii',
    blurb: 'CRM, invoicing, projects and stock in one bill',
    category: 'Save Money',
    title: 'What does your back office cost per employee?',
    intro:
      'A CRM, a project tool, invoicing, timesheets and stock usually arrive as five separate subscriptions. FLOWii runs all of them from one account and prices it per user. Estimate what the split costs you.',
    fields: [
      {
        id: 'people',
        label: 'People who need a login',
        kind: 'num',
        value: 20,
        min: 1,
        max: 2000,
        step: 1,
      },
      {
        id: 'perPerson',
        label: 'What you pay now per person, per month',
        hint: 'CRM + projects + invoicing + attendance + stock added up',
        kind: 'money',
        value: 45,
        min: 0,
        max: 500,
        step: 5,
      },
      {
        id: 'flowiiPrice',
        label: 'FLOWii MAXIMUM price per user, per month',
        hint: '29 EUR on the list; enter your local equivalent',
        kind: 'money',
        value: 29,
        min: 0,
        max: 300,
        step: 1,
      },
      {
        id: 'adminHours',
        label: 'Hours a month spent re-typing between them',
        kind: 'num',
        value: 16,
        min: 0,
        max: 400,
        step: 1,
      },
      {
        id: 'hourRate',
        label: 'What one of those hours costs',
        kind: 'money',
        value: 28,
        min: 0,
        max: 300,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const people = v.people ?? 0;
      const current = people * (v.perPerson ?? 0);
      const flowii = people * (v.flowiiPrice ?? 0);
      const licence = current - flowii;
      const admin = (v.adminHours ?? 0) * (v.hourRate ?? 0) * 0.5;
      const total = licence + admin;
      return {
        label: 'Saved per month on software and admin',
        includedCost: flowii,
        month: total,
        rows: [
          ['Your separate tools', `${money(current)}/mo`],
          ['FLOWii MAXIMUM', `${money(flowii)}/mo`],
          ['Licence saving', `${money(licence)}/mo`],
          ['Admin time saved', `${money(admin)}/mo`],
          ['Saving per year', `${money(total * 12)}/yr`],
        ],
        note:
          'FLOWii lists MAXIMUM at 29 EUR per user a month, or 24.65 EUR on annual billing. Invoicing for one user is free, every plan includes 10 outbound e-invoices a month, and the 30-day trial needs no card. The admin figure assumes half of the re-typing disappears; FLOWii publishes no figure for that.',
      };
    },
    cta: {
      text: 'FLOWii puts CRM, projects, invoicing, finances, attendance and stock in one account, priced per user, with a 30-day trial and no card.',
      btn: 'Start a free FLOWii trial',
      url: 'https://app.flowii.com/Affiliate/Register?aog=TWPAITtUgkebNmAIt1S5Yg&ru=http%3A%2F%2Fapp.flowii.com%2FAccount%2FRegister',
    },
  },
];
