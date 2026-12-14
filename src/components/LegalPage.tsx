import { Mail } from 'lucide-react';

export const legalLinks = {
  contact: 'Contact',
  privacy: 'Privacy & cookies',
  terms: 'Website terms',
  'affiliate-disclosure': 'Affiliate disclosure',
} as const;

export type LegalPageId = keyof typeof legalLinks;

const contact = 'pasivnaa.i@gmail.com';

function ContactEmail() {
  return <a className="font-semibold text-teal-900 underline underline-offset-4 break-all" href={'mailto:' + contact}>{contact}</a>;
}

function OperatorDetails() {
  return (
    <dl className="space-y-2">
      <div><dt className="font-semibold">Registered business name</dt><dd>Juraj Brandobur</dd></div>
      <div><dt className="font-semibold">Registered place of business</dt><dd>Dukelská 1388/47, 900 01 Modra, Slovakia</dd></div>
      <div><dt className="font-semibold">Business phone</dt><dd>
        <a className="text-teal-900 underline underline-offset-4" href="tel:+421952611657">+421 952 611 657</a>
      </dd></div>
      <div><dt className="font-semibold">Business identification number (IČO)</dt><dd>46598014</dd></div>
      <div><dt className="font-semibold">Trade register (Živnostenský register)</dt><dd>
        Okresný úrad Pezinok, no. 130-22359 · <a className="underline" href="https://rpo.minv.sk/new/organization/3577442">Official register entry</a>
      </dd></div>
    </dl>
  );
}

export default function LegalPage({ page }: { page: LegalPageId }) {
  return (
    <article className="mx-auto w-full max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-5 text-slate-800 sm:p-9 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_p+p]:mt-3">
      <h1 className="text-3xl font-semibold text-slate-950 sm:text-4xl">{legalLinks[page]}</h1>
      {page === 'contact' && <>
        <p>Get in touch about Efficient Ads, our calculators and reports, listing corrections, or a privacy request.</p>
        <div className="flex items-start gap-3 rounded-lg bg-stone-50 p-4">
          <Mail className="mt-1 shrink-0" size={18} aria-hidden="true" />
          <div><p className="font-semibold">Efficient Ads · A.I. Marketing</p><p><ContactEmail /></p></div>
        </div>
        <section>
          <h2>Website operator</h2>
          <OperatorDetails />
        </section>
      </>}
      {page === 'privacy' && <>
        <section>
          <h2>Data controller</h2>
          <OperatorDetails />
          <p className="mt-3">For privacy questions or requests, email <ContactEmail />.</p>
        </section>
        <section>
          <h2>Visiting the site</h2>
          <p>Efficient Ads is hosted on GitHub Pages. Hosting providers receive technical request information such as your IP address and requested page to deliver and secure the site. See the <a className="underline" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a>.</p>
        </section>
        <section>
          <h2>Using the tools</h2>
          <p>Website reports send the public homepage or domain to Google PageSpeed Insights, Public DNS, Hugging Face, Jina Reader for fallback HTML retrieval and DNSniffer if selected. Google Maps searches may use the public company name and location when enabled. Imported reviews, reports and business figures are processed locally. Printouts and downloads may contain commercial figures. See <a className="underline" href="https://policies.google.com/privacy">Google privacy</a> and <a className="underline" href="https://maps.google.com/help/terms_maps/">Google Maps terms</a>.</p>
          <p>Personalised calculator links contain the inputs, currency and scenario in the URL fragment. Anyone with the link can see these numbers. Share only figures you are comfortable disclosing.</p>
          <p>Fonts load from Google Fonts and product icons from DuckDuckGo. These services receive network requests including your IP address. Calculator inputs are excluded from these requests.</p>
          <p>Many calculators and file tools process inputs in your browser. Live lookup tools send the relevant query to the data source to return results. Depending on the tool, this can include a domain name, company name, technology or search term. Email domain checks send the domain portion of the address to DNS resolvers.</p>
          <p>Sources may include DNSniffer, Google Public DNS, Cloudflare, Hugging Face, Overture Maps, GLEIF, USAspending, GitHub and Algolia. These services may receive your IP address and process requests under their own privacy policies, including outside the European Economic Area. Avoid putting confidential information in public search fields.</p>
        </section>
        <section>
          <h2>Cookies and third-party links</h2>
          <p>Efficient Ads does not set advertising or analytics cookies on this site. When you follow an external or affiliate link, the destination may use cookies or referral identifiers under its own policies.</p>
        </section>
        <section>
          <h2>Email and privacy requests</h2>
          <p>If you email us, we receive your address, message, and any attachments through Gmail. We use this information to respond and handle the request, based on our legitimate interest in managing correspondence. We keep it for as long as needed for those purposes and any applicable legal obligations.</p>
          <p>Where the GDPR applies, you may request access, correction, erasure, restriction or portability, and object to processing where applicable. You may also complain to the <a className="underline" href="https://dataprotection.gov.sk/">Slovak Office for Personal Data Protection</a> or your local supervisory authority.</p>
        </section>
      </>}
      {page === 'terms' && <>
        <section>
          <h2>Using Efficient Ads</h2>
          <p>Efficient Ads provides a software directory, estimates, browser tools and links to external resources. Estimates depend on the inputs and assumptions shown. Verify figures and source records before relying on them for a business decision.</p>
        </section>
        <section>
          <h2>Third-party products and data</h2>
          <p>Third-party providers set their own pricing, eligibility and purchase terms. For purchases made through a provider, its terms govern the purchase. Public data and tool results may be incomplete or out of date. Review the source licence and any applicable privacy requirements before reusing data.</p>
          <p>Brand lookalike results are candidates for review. Check ownership and any linked evidence before taking action.</p>
        </section>
        <section>
          <h2>Questions and corrections</h2>
          <p>Email <ContactEmail />. Mandatory rights under applicable law continue to apply.</p>
        </section>
      </>}
      {page === 'affiliate-disclosure' && <>
        <p>Efficient Ads may earn a commission or referral reward when you use some links to sign up or buy from a provider. The provider sets the price and the terms of its offer.</p>
        <p>Check the provider's current pricing and eligibility before signing up. For questions about an affiliate relationship, email <ContactEmail />.</p>
      </>}
    </article>
  );
}
