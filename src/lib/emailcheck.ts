/* Email verification, ported from Lead Studio's engine/verify.py.
   Same order as the original, cheapest first: syntax, placeholder, file-not-a-domain,
   disposable provider, typo, role account, then mail servers. The mail-server step
   uses DNS over HTTPS so it runs in the browser with no key and no server of ours. */

export const DISPOSABLE = new Set([
  'mailinator.com', 'guerrillamail.com', '10minutemail.com', 'tempmail.com', 'temp-mail.org',
  'throwawaymail.com', 'yopmail.com', 'trashmail.com', 'sharklasers.com', 'getnada.com',
  'dispostable.com', 'maildrop.cc', 'fakeinbox.com', 'mytemp.email', 'spam4.me',
  'grr.la', 'guerrillamailblock.com', 'pokemail.net', 'tempinbox.com', 'emailondeck.com',
]);

const ROLE_PREFIXES = new Set([
  'admin', 'administrator', 'info', 'sales', 'support', 'contact', 'hello', 'help', 'billing',
  'office', 'team', 'marketing', 'enquiries', 'inquiries', 'enquiry', 'noreply', 'no-reply',
  'postmaster', 'webmaster', 'abuse', 'privacy', 'jobs', 'careers', 'hr', 'accounts',
]);

export const TYPO_DOMAINS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gnail.com': 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
};

const BAD_DOMAIN_RX = /\.(png|jpg|jpeg|gif|webp|svg|css|js)$/i;
const PLACEHOLDER_RX = /(example\.(com|org|net)|test@|your@email|email@domain|n\/a|none|^\W*$|@\W)/i;
const EMAIL_RX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export type Status = 'valid' | 'risky' | 'invalid' | 'unknown';

export interface AddressCheck {
  email: string;
  domain: string;
  status: Status;
  detail: string;
  needsMx: boolean;
  mx: string[];
}

export const domainOf = (addr: string): string => {
  const parts = String(addr || '').trim().toLowerCase().split('@');
  return parts.length > 1 ? parts[parts.length - 1].replace(/\.$/, '') : '';
};

export const isRoleAddress = (addr: string): boolean => {
  const at = String(addr || '').lastIndexOf('@');
  if (at < 1) return false;
  const local = String(addr).slice(0, at).split('+')[0].toLowerCase();
  return ROLE_PREFIXES.has(local);
};

export function checkAddress(input: string): AddressCheck {
  const email = String(input || '').trim();
  const blank: AddressCheck = { email, domain: domainOf(email), status: 'invalid', detail: '', needsMx: false, mx: [] };
  if (!email) return { ...blank, detail: 'No address.' };
  if (!EMAIL_RX.test(email)) return { ...blank, detail: 'Not a valid email address.' };

  const at = email.lastIndexOf('@');
  const local = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase();

  if (PLACEHOLDER_RX.test(email)) return { ...blank, domain, detail: 'Placeholder or example address.' };
  if (BAD_DOMAIN_RX.test(domain)) return { ...blank, domain, detail: 'That is a file, not a domain.' };
  if (DISPOSABLE.has(domain)) {
    return { ...blank, domain, status: 'risky', detail: 'Disposable mailbox provider.' };
  }
  if (TYPO_DOMAINS[domain]) {
    return { ...blank, domain, status: 'risky', detail: 'Likely typo of ' + TYPO_DOMAINS[domain] + '.' };
  }
  return { ...blank, domain, status: 'unknown', detail: 'Waiting for the mail-server check.', needsMx: true };
}

export type MxState = 'ok' | 'a_only' | 'none' | 'unresolved' | 'error';

export interface MxAnswer {
  hosts: string[];
  state: MxState;
}

interface DohRecord {
  type: number;
  data: string;
}

interface DohReply {
  Status: number;
  Answer?: DohRecord[];
}

async function askDoh(base: string, name: string, type: string): Promise<DohReply | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const url = base + '?name=' + encodeURIComponent(name) + '&type=' + type;
    const response = await fetch(url, {
      headers: { accept: 'application/dns-json' },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return (await response.json()) as DohReply;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

const exchangers = (reply: DohReply | null): string[] => {
  if (!reply || !reply.Answer) return [];
  return reply.Answer.filter((record) => record.type === 15)
    .map((record) => record.data.trim().split(/\s+/).pop() ?? '')
    .map((host) => host.replace(/\.$/, '').toLowerCase())
    .filter(Boolean)
    .sort();
};

export async function mxLookup(domain: string): Promise<MxAnswer> {
  const endpoints = ['https://cloudflare-dns.com/dns-query', 'https://dns.google/resolve'];
  let answered = false;
  for (const endpoint of endpoints) {
    const reply = await askDoh(endpoint, domain, 'MX');
    if (!reply) continue;
    answered = true;
    if (reply.Status === 3) return { hosts: [], state: 'unresolved' };
    const hosts = exchangers(reply);
    if (hosts.length) return { hosts, state: 'ok' };
    const address = await askDoh(endpoint, domain, 'A');
    if (address && address.Status === 3) return { hosts: [], state: 'unresolved' };
    if (address && (address.Answer ?? []).some((record) => record.type === 1)) {
      return { hosts: [domain], state: 'a_only' };
    }
    return { hosts: [], state: 'none' };
  }
  return { hosts: [], state: answered ? 'none' : 'error' };
}

export function finishCheck(check: AddressCheck, answer: MxAnswer): AddressCheck {
  if (!check.needsMx) return check;
  const result = { ...check, needsMx: false, mx: answer.hosts };
  const isRole = isRoleAddress(check.email);

  if (answer.state === 'error') {
    return { ...result, status: 'unknown', detail: 'Could not reach a name server from this tab.' };
  }
  if (answer.state === 'unresolved') {
    return { ...result, status: 'invalid', detail: 'Domain does not resolve - the address cannot receive mail.' };
  }
  if (answer.state === 'none') {
    return { ...result, status: 'invalid', detail: 'Domain has no mail server (no MX record).' };
  }
  if (isRole) {
    return { ...result, status: 'risky', detail: 'Role address (info@, sales@...) - real, but lower reply rates.' };
  }
  if (answer.state === 'a_only') {
    return { ...result, status: 'valid', detail: 'Domain resolves, no MX record found.' };
  }
  return { ...result, status: 'valid', detail: 'Mail server found: ' + answer.hosts[0] };
}
