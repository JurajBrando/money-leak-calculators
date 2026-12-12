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
        hint: 'Estimate using reconciled campaign and sales data',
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
      text: 'Ask HYROS to demonstrate how it matches conversions to campaigns and sends conversion signals to ad platforms. Compare the results with your order records.',
      btn: 'See how HYROS tracking works',
      url: 'https://hyros.com/affiliate-grow.html?fpr=juraj70',
    },
  },
  {
    id: 'quoteiq',
    name: 'QuoteIQ',
    blurb: 'Quotes, customer self-quoting, scheduling and follow-ups for home service pros',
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
      text: 'QuoteIQ handles estimates, scheduling, invoicing and follow-ups for home service businesses. Customers can request their own quote online (InstaQuote), a 24/7 AI call assistant can answer missed calls, and review requests go out automatically.',
      btn: 'Try QuoteIQ',
      url: 'https://admin-quoteiq.web.app/register?via=juraj',
    },
  },
  {
    id: 'dermis',
    name: 'Dermis',
    blurb: 'Branded patient app with targeted offers and memberships',
    category: 'Recommended Software',
    title: 'How much extra could a patient app earn from patients you already have?',
    intro:
      'Dermis builds a branded patient app that sends targeted offers, memberships, rewards and referral prompts. Estimate what a small share of purchases would add.',
    fields: [
      {
        id: 'patients',
        label: 'Active patients you can contact',
        hint: 'Patients seen in the last 12 to 24 months who agreed to hear from you',
        kind: 'num',
        value: 1500,
        min: 0,
        max: 200000,
        step: 10,
      },
      {
        id: 'adopt',
        label: 'Patients who install and use the app',
        hint: 'Your best guess, it depends on how you introduce it',
        kind: 'pct',
        value: 20,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        id: 'repeat',
        label: 'App users who would already return this month',
        hint: 'Baseline repeat purchase rate without the offer. Use aggregate figures only.',
        kind: 'pct', value: 10, min: 0, max: 100, step: 1,
      },
      {
        id: 'conv',
        label: 'Remaining app users who buy because of the offer',
        kind: 'pct',
        value: 3,
        min: 0,
        max: 100,
        step: 0.5,
      },
      {
        id: 'value',
        label: 'Average value of an offer purchase',
        hint: 'A treatment, package or membership payment',
        kind: 'money',
        value: 250,
        min: 0,
        max: 100000,
        step: 10,
      },
    ],
    compute: (v, money = usd) => {
      const users = (v.patients ?? 0) * pct(v.adopt ?? 0);
      const baseline = users * pct(v.repeat ?? 0);
      const sales = (users - baseline) * pct(v.conv ?? 0);
      const rev = sales * (v.value ?? 0);
      return {
        label: 'Estimated extra revenue per month',
        month: rev,
        rows: [
          ['Patients using the app', numFmt(users)],
          ['Expected repeat buyers without the offer', numFmt(baseline)],
          ['Additional offer purchases per month', numFmt(sales)],
          ['Revenue from those purchases', `${money(rev)}/mo`],
        ],
        note: 'Adoption and purchase rates are your assumptions, not Dermis figures. Memberships, rewards and referrals could add to this and are not counted.',
      };
    },
    cta: {
      text: 'Dermis builds a branded app for your clinic from your website, then sends your patients targeted offers, memberships, rewards and referral prompts.',
      btn: 'Preview your clinic app free',
      url: 'https://www.dermis.app/?_from=juraj36',
    },
  },
];
