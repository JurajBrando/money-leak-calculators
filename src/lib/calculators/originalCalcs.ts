import { clamp, money as usd, numFmt, pct, type CalcDef } from './types';

export const originalCalcs: CalcDef[] = [
  {
    id: 'hyros',
    name: 'HYROS',
    blurb: 'Catch the sales Meta and Google miss',
    category: 'Recommended Software',
    title: 'How much of your ad budget is flying blind?',
    intro:
      'When Meta, Google and your checkout disagree about where sales came from, budget moves to the wrong campaigns. Enter your spend to see the size of that gap.',
    fields: [
      {
        id: 'spend',
        label: 'Monthly ad spend',
        hint: 'All paid channels combined',
        kind: 'money',
        value: 20000,
        min: 0,
        max: 1000000,
        step: 500,
      },
      {
        id: 'roas',
        label: 'ROAS your ad platforms report',
        hint: 'Revenue per $1 of ad spend',
        kind: 'x',
        value: 3,
        min: 0,
        max: 30,
        step: 0.1,
      },
      {
        id: 'untracked',
        label: 'Sales you cannot trace to a source',
        hint: 'Share of orders marked direct, unknown or mismatched',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 90,
        step: 1,
      },
      {
        id: 'misallocated',
        label: 'Untraced budget that lands on weak campaigns',
        hint: 'Your best guess. Without tracking, 20 to 30% is a common assumption',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const u = pct(clamp(v.untracked ?? 0, 0, 90));
      const w = pct(clamp(v.misallocated ?? 0, 0, 100));
      const spend = v.spend ?? 0;
      const roas = v.roas ?? 0;
      const reported = spend * roas;
      const untraced = (reported * u) / (1 - u);
      const blind = spend * u;
      const waste = blind * w;
      return {
        label: 'Estimated ad budget misallocated per month',
        month: waste,
        rows: [
          ['Revenue you cannot trace to a source', `${money(untraced)}/mo`],
          ['Ad budget decided without clear data', `${money(blind)}/mo`],
          ['Of that, spent on weak campaigns', `${money(waste)}/mo`],
        ],
        note: 'Untraced revenue assumes the reported ROAS covers only the share of sales you can trace.',
      };
    },
    cta: {
      text: 'HYROS ties each sale back to the ad, email or call that caused it, including sales Meta and Google miss. It fits accounts spending $5K or more a month on ads.',
      btn: 'See how HYROS tracking works',
      url: 'http://hyros.com/affiliate-grow.html?fpr=juraj70',
    },
  },
  {
    id: 'quoteiq',
    name: 'QuoteIQ',
    blurb: 'Quotes, scheduling and follow-ups for home service pros',
    category: 'Recommended Software',
    title: 'How many jobs are slipping past your phone and your quotes?',
    intro:
      'Home service jobs go to whoever answers first and follows up. Count what unanswered calls and forgotten quotes cost you each month.',
    fields: [
      {
        id: 'calls',
        label: 'New customer calls per week',
        hint: 'Calls from people who want a price or a visit',
        kind: 'num',
        value: 40,
        min: 0,
        max: 2000,
        step: 1,
      },
      {
        id: 'missed',
        label: 'Calls you miss or return late',
        hint: 'On jobs, after hours, on voicemail',
        kind: 'pct',
        value: 25,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'closeCall',
        label: 'Close rate when you do reach the customer',
        kind: 'pct',
        value: 35,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average job value',
        kind: 'money',
        value: 450,
        min: 0,
        max: 100000,
        step: 10,
      },
      {
        id: 'quotes',
        label: 'Quotes sent per month',
        kind: 'num',
        value: 60,
        min: 0,
        max: 5000,
        step: 1,
      },
      {
        id: 'unfollowed',
        label: 'Quotes that never get a follow-up',
        hint: 'No text, call or reminder after sending',
        kind: 'pct',
        value: 40,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'closeFollow',
        label: 'Close rate on quotes you follow up',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
    ],
    compute: (v, money = usd) => {
      const perMonth = ((v.calls ?? 0) * 52) / 12;
      const missedJobs = perMonth * pct(v.missed ?? 0) * pct(v.closeCall ?? 0);
      const missedRev = missedJobs * (v.value ?? 0);
      const quoteJobs =
        (v.quotes ?? 0) * pct(v.unfollowed ?? 0) * pct(v.closeFollow ?? 0);
      const quoteRev = quoteJobs * (v.value ?? 0);
      return {
        label: 'Estimated revenue lost per month',
        month: missedRev + quoteRev,
        rows: [
          ['Jobs lost to missed calls', `${numFmt(missedJobs)} jobs`],
          ['Revenue from missed calls', `${money(missedRev)}/mo`],
          ['Jobs lost to quotes with no follow-up', `${numFmt(quoteJobs)} jobs`],
          ['Revenue from forgotten quotes', `${money(quoteRev)}/mo`],
        ],
        note: 'Assumes missed callers would have closed at your normal rate. Some will have called a competitor already.',
      };
    },
    cta: {
      text: 'QuoteIQ handles quotes, scheduling, invoicing and automatic follow-ups for home service businesses, so fewer quotes go quiet.',
      btn: 'Try QuoteIQ',
      url: 'https://admin-quoteiq.web.app/register?via=juraj',
    },
  },
  {
    id: 'dermis',
    name: 'Dermis',
    blurb: "Your clinic's 24/7 sales engine",
    category: 'Recommended Software',
    title: 'How many patients does your clinic lose before the first reply?',
    intro:
      'People ask about treatments in the evening and on weekends, then book with whoever answers first. See what unanswered inquiries cost your clinic.',
    fields: [
      {
        id: 'inq',
        label: 'New patient inquiries per month',
        hint: 'Calls, web forms, DMs and chat messages',
        kind: 'num',
        value: 120,
        min: 0,
        max: 5000,
        step: 1,
      },
      {
        id: 'slow',
        label: 'Inquiries answered after more than an hour, or never',
        hint: 'Include evenings and weekends',
        kind: 'pct',
        value: 35,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'book',
        label: 'Booking rate when answered quickly',
        kind: 'pct',
        value: 30,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'value',
        label: 'Average value of a first treatment',
        kind: 'money',
        value: 350,
        min: 0,
        max: 100000,
        step: 10,
      },
    ],
    compute: (v, money = usd) => {
      const slowCount = (v.inq ?? 0) * pct(v.slow ?? 0);
      const lost = slowCount * pct(v.book ?? 0);
      const rev = lost * (v.value ?? 0);
      return {
        label: 'Estimated revenue lost per month',
        month: rev,
        rows: [
          ['Inquiries answered too late', numFmt(slowCount)],
          ['Patients lost before booking', numFmt(lost)],
          ['Revenue from first visits', `${money(rev)}/mo`],
        ],
        note: 'This counts first visits only. Repeat treatments from those patients would add to the total.',
      };
    },
    cta: {
      text: 'Dermis replies to clinic inquiries around the clock and moves people toward a booking, so late-night messages stop going cold.',
      btn: 'See how Dermis works',
      url: 'https://www.dermis.app/?_from=juraj36',
    },
  },
];
