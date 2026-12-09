/* The free cleaning rules from Lead Studio: junk domains, free mailboxes, duplicates. */

const FREE_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'ymail.com', 'rocketmail.com', 'msn.com', 'icloud.com',
  'me.com', 'mac.com', 'aol.com', 'aim.com', 'protonmail.com', 'proton.me', 'pm.me',
  'web.de', 'mail.ru', 'inbox.ru', 'list.ru', 'bk.ru', 'ya.ru', 'rambler.ru',
  'seznam.cz', 'centrum.cz', 'email.cz', 'volny.cz', 'azet.sk', 'zoznam.sk', 'pobox.sk',
  'post.sk', 't-online.de', 'freenet.de', 'orange.fr', 'wanadoo.fr', 'laposte.net',
  'free.fr', 'sfr.fr', 'libero.it', 'virgilio.it', 'tiscali.it', 'qq.com', '163.com',
  '126.com', 'naver.com', 'hanmail.net', 'rediffmail.com', 'sbcglobal.net', 'att.net',
  'comcast.net', 'verizon.net', 'cox.net', 'btinternet.com', 'sky.com', 'bigpond.com',
  'optusnet.com.au', 'shaw.ca', 'rogers.com', 'telus.net', 'ukr.net', 'interia.pl',
  'o2.pl', 'wp.pl', 'onet.pl',
]);

const FREE_FAMILIES = ['yahoo.', 'hotmail.', 'outlook.', 'live.', 'gmx.', 'yandex.'];
const RESERVED_TLDS = new Set([
  'local', 'localhost', 'localdomain', 'internal', 'intranet', 'corp',
  'invalid', 'test', 'example', 'lan', 'home', 'arpa',
]);
const TEST_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net', 'example.edu',
  'domain.com', 'yourdomain.com', 'mydomain.com',
]);
const EMPTY = new Set(['', '-', '--', '\u2014', '\u2013', 'n/a', 'na', 'none', 'null', 'unknown', '0', '.']);

const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const TLD = /^(?:[a-z]{2,24}|xn--[a-z0-9-]{2,60})$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const clean = (value: string): string => String(value ?? '').trim().toLowerCase();

export const isFreeDomain = (domain: string): boolean => {
  const value = clean(domain);
  return FREE_DOMAINS.has(value) || FREE_FAMILIES.some((family) => value.startsWith(family));
};

export const domainOf = (value: string): string => {
  let raw = clean(value);
  if (!raw) return '';
  raw = raw.replace(/^[a-z]+:\/\//, '');
  raw = raw.replace(/^www\./, '');
  raw = raw.split('/')[0].split('?')[0].split('#')[0];
  raw = raw.split('@').pop() ?? raw;
  raw = raw.replace(/:\d+$/, '').replace(/\.$/, '');
  return raw;
};

export const junkReason = (value: string): string => {
  const raw = clean(value);
  if (!raw) return 'empty';
  if (IPV4.test(raw)) return 'ip address';
  const host = domainOf(raw);
  if (!host || !host.includes('.')) return 'not a host';
  if (IPV4.test(host)) return 'ip address';
  if (TEST_DOMAINS.has(host)) return 'placeholder';
  const labels = host.split('.');
  if (host.length > 253 || labels.some((label) => label.length > 63)) return 'too long';
  if (RESERVED_TLDS.has(labels[labels.length - 1])) return 'reserved tld';
  if (!TLD.test(labels[labels.length - 1])) return 'bad tld';
  return '';
};

export const isFreeMailbox = (email: string): boolean => {
  const value = clean(email);
  return value.includes('@') && isFreeDomain(value.split('@').pop() ?? '');
};

export interface LeadRow {
  email: string;
  domain: string;
  verdict: string;
}

export interface CleanResult {
  rows: LeadRow[];
  kept: number;
  dropped: number;
  reasons: { reason: string; count: number }[];
}

const EMAIL_IN_TEXT = /[^\s,;<>()\[\]"']+@[^\s,;<>()\[\]"']+\.[a-z]{2,}/gi;

export function extractCandidates(text: string): string[] {
  const found: string[] = [];
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  for (const line of lines) {
    const emails = line.match(EMAIL_IN_TEXT);
    if (emails && emails.length) {
      found.push(...emails);
      continue;
    }
    const bare = line.trim();
    if (!bare) continue;
    const parts = bare.split(/[\t,;|]/);
    for (const part of parts) {
      const value = part.trim();
      if (value) found.push(value);
    }
  }
  return found;
}

export function cleanList(text: string, dropFree: boolean): CleanResult {
  const candidates = extractCandidates(text);
  const seen = new Set<string>();
  const rows: LeadRow[] = [];
  const reasons = new Map<string, number>();
  let dropped = 0;

  const drop = (row: LeadRow) => {
    dropped += 1;
    reasons.set(row.verdict, (reasons.get(row.verdict) ?? 0) + 1);
    rows.push(row);
  };

  for (const candidate of candidates) {
    const value = clean(candidate).replace(/^mailto:/, '');
    if (EMPTY.has(value)) continue;

    const email = value.includes('@') ? value : '';
    const host = domainOf(email || value);

    if (email && !EMAIL.test(email)) {
      drop({ email: value, domain: host, verdict: 'not an email' });
      continue;
    }
    if (!email && !host.includes('.')) {
      drop({ email: value, domain: host, verdict: 'not an email' });
      continue;
    }
    const reason = junkReason(host);
    if (reason) {
      drop({ email: value, domain: host, verdict: 'junk domain (' + reason + ')' });
      continue;
    }

    const key = email || host;
    if (seen.has(key)) {
      drop({ email: value, domain: host, verdict: 'duplicate' });
      continue;
    }
    seen.add(key);

    if (dropFree && email && isFreeMailbox(email)) {
      drop({ email: value, domain: host, verdict: 'free mailbox' });
      continue;
    }

    rows.push({ email: email || '', domain: host, verdict: 'keep' });
  }

  return {
    rows,
    kept: rows.filter((r) => r.verdict === 'keep').length,
    dropped,
    reasons: [...reasons.entries()]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
  };
}
