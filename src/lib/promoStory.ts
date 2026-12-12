import { buildPromoStory, type PromoStoryInput } from './promoTemplates';
export type Brief = {
  spec?: PromoStoryInput;
  highlight?: string;
  title: string;
  finding: string;
  detail: string;
  download?: string;
  dataset?: boolean;
  inputs?: string[];
  question?: string;
};
export const cuts = ['In action', 'Big reveal', 'Field notes', 'Walkthrough'] as const;
export type Cut = 0 | 1 | 2 | 3;
// A matched brief chooses an illustration and two different editorial angles.
type Subject = 'map' | 'bill' | 'scan' | 'files';
const beats: [RegExp, Subject, string, string, string][] = [
  [
    /map lead|overture|store locator|alltheplaces/i,
    'map',
    'Which businesses are on the next block?',
    'Start with a street. Build a shortlist.',
    'Pick a territory. Filter by business type.',
  ],
  [
    /technology search|technographic/i,
    'scan',
    'Who already uses the software you sell to?',
    'Start with the stack.',
    'Pick the technologies your ideal client uses.',
  ],
  [
    /audit|website report/i,
    'scan',
    'What would you fix first?',
    'Put the website under a microscope.',
    'Check the evidence. Rank the gaps.',
  ],
  [
    /brand|lookalike|fake shop/i,
    'scan',
    'Would your customers spot the copy?',
    'One letter can change the store.',
    'Compare similar domains. Verify each match.',
  ],
  [
    /email|deliverab|mailbox|lead clean/i,
    'scan',
    'Would you send to this list?',
    'Before you hit send…',
    'Review flagged addresses first.',
  ],
  [
    /domain/i,
    'scan',
    'Which domains made the cut?',
    'Narrow the search.',
    'Check the matching names against your criteria.',
  ],
  [
    /seo|keyword|landing page/i,
    'scan',
    'Can buyers find you?',
    'Take a closer look at the page.',
    'Review the signals behind the score.',
  ],
  [
    /discount/i,
    'bill',
    'Can you afford that discount?',
    'The price drops. What happens to volume?',
    'Compare contribution before and after the cut.',
  ],
  [
    /profit|overhead|investment|break.even/i,
    'bill',
    'What’s left after costs?',
    'Follow the money.',
    'Put income and costs side by side.',
  ],
  [
    /job priority|crew size/i,
    'bill',
    'Which job deserves the next hour?',
    'Your crew has limited time.',
    'Compare the return on each hour.',
  ],
  [
    /contract|hiring|new compan|lead studio|prospect/i,
    'files',
    'Who belongs on your call list?',
    'Find a reason to reach out.',
    'Check the evidence before contacting a lead.',
  ],
  [
    /invoice|stock|price/i,
    'files',
    'What changed in the numbers?',
    'Check the line items.',
    'Review the figures before you decide.',
  ],
  [
    /campaign|attribution/i,
    'scan',
    'Which click led to the sale?',
    'Trace the campaign.',
    'Check the source before spending more.',
  ],
  [
    /video|vertical clip|powerpoint/i,
    'files',
    'Ready to show your work?',
    'From brief to final cut.',
    'Review the settings before you export.',
  ],
];
export function story(b: Brief, cut: Cut) {
  const match = beats.find(([re]) => re.test(b.title));
  const subject: Subject = b.inputs ? 'bill' : (match?.[1] ?? 'files');
  const name = b.title.replace(/ (report|estimate)$/i, '');
  const hook =
    b.question ||
    (b.dataset && !/^\d/.test(b.finding) ? b.finding : match?.[2]) ||
    (/\?$/.test(b.finding) ? b.finding : name);
  const process = b.inputs?.join('   /   ') || (b.dataset ? b.detail : match?.[4] || b.detail);
  const result = b.dataset && hook === b.finding ? b.title : b.finding.endsWith('?') ? b.detail : b.finding;
  const payoff = b.inputs ? b.detail : b.dataset ? b.detail : match?.[3] || b.title;
  const cta =
    b.download ||
    (b.dataset ? 'Get the data free' : b.inputs ? 'Get your free estimate' : 'Get your free report');
  const scripts = [
    [hook, process, result, cta],
    [result, b.inputs ? 'What’s behind the estimate?' : match?.[3] || hook, process, cta],
    [
      match?.[3] || (b.inputs ? 'Would you sign off on this cost?' : 'What’s inside the file?'),
      process,
      result,
      cta,
    ],
  ];
  const hash = typeof window === 'undefined' ? '' : window.location.hash;
  const spec =
    b.spec ??
    (b.dataset
      ? {
          kind: 'resource',
          description: b.detail,
          path: /^#(?:res|tool)-[a-z0-9-]+$/.test(hash) ? hash : undefined,
        }
      : /^#tool-[a-z0-9-]+$/.test(hash)
        ? { kind: 'tool', id: hash.slice(1) }
        : { kind: 'report' });
  const walkthrough = cut === 3 ? buildPromoStory(b.title, b.highlight || b.finding, { ...spec, query: b.inputs?.join('  ·  ') || b.spec?.query }) : undefined;
  return {
    walkthrough,
    subject,
    title: b.title,
    cut,
    lines: walkthrough
      ? [
          walkthrough.hook,
          walkthrough.actionOne,
          walkthrough.actionTwo,
          walkthrough.result,
          walkthrough.ctaTitle,
        ]
      : scripts[cut],
    caption: cut === 1 ? result : payoff,
    labels: walkthrough
      ? ['HOOK', 'FIRST STEP', 'SECOND STEP', 'RESULT', 'CALL TO ACTION']
      : cut === 1
        ? ['THE RESULT', 'LOOK CLOSER', 'HOW IT WORKS', 'YOUR TURN']
        : cut === 2
          ? ['FIELD NOTES', 'THE METHOD', 'THE TAKEAWAY', 'TRY IT']
          : ['THE QUESTION', 'IN ACTION', 'THE RESULT', 'YOUR TURN'],
  };
}
export type Story = ReturnType<typeof story>;
