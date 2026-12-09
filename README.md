# Money Leak Calculators

39 calculators that show where a business leaks money, 8 free B2B tools and 12 open datasets you can download. One static React app, no backend, no accounts.

Live site: https://jurajbrando.github.io/money-leak-calculators/

## What is in it

- **39 calculators** in 8 tabs: A.I. Scale Tools, Save Money, Home Service, Medical Clinics, Marketing & Content, E-Commerce, Sales & Outreach, Operations & Software.
- **8 free tools** that run in the browser: invoice to CSV, site orders, lead list cleaner, email verifier, domain finder, hiring pulse, new companies, contract wins.
- **12 datasets** with download pages and setup notes: Overture Maps, DNSniffer domain lists, Google Ads reports, PDL company list, Foursquare places, Web Data Commons markup, Open Web Index, US company registry, world firms, open registry snapshots, UK Companies House, website technologies.

## Run it

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # static files in dist/
```

`vite.config.ts` uses a relative base, so `dist/` works at a domain root or in a subfolder.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

## Data

The three live tools fetch open datasets straight from Hugging Face in the browser:

| Tool | Dataset | Licence |
| --- | --- | --- |
| Hiring pulse | `cleanyield/weekly-tech-hiring-index` | CC BY 4.0 |
| New companies | `tacps126/new-company-registrations` | public registers, per source |
| Contract wins | `HarshitKZ/contract-wins-2019-2026` (25% sample) | CC BY-NC 4.0 |

The download pages link to the publishers; each page states its own licence. Nothing is uploaded and no API key is needed.

## Notes

Calculator results are estimates built from the numbers a visitor enters. Buttons marked with a referral link may earn a commission at no extra cost to the visitor.
