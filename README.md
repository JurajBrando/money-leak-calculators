# Efficient Ads

40 software calculators, comparisons, buyer guides, browser tools and downloadable datasets. No account is required.

Live site: https://efficientads.eu/

## Run it

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

The Vite build targets the domain root. The post-build script renders HTML, metadata and canonical URLs for each software page, the homepage, comparisons and guides. It also writes the sitemap. Existing calculator hashes redirect to the corresponding software URL.

## Maintaining the directory

- Keep product IDs consistent across the calculators, buyer assessments and offer pages. Choose a scenario input where a higher value increases the opportunity. The tests check the low, default and high inputs.
- Price and review text are editorial snapshots. Update the linked evidence and assessment date when revising them.
- Calculations use USD internally. EUR and GBP use a visitor-supplied rate. The estimate fragment contains baseline inputs, rate and scenario. It does not create a server-side record.
- For models that deduct a fee from the headline, set includedCost so the return calculation can reconstruct gross benefit before deducting the total cost once.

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

## Website business report

Open `/website-report/` and enter a public website. The browser uses the origin for the two PageSpeed tests. The report reads homepage HTML directly or through Jina Reader when direct access fails. It inspects up to 4 MB for offers, contact paths, checkout and booking cues, software markers and business ratings from structured data. Published ratings stay separate from verified Google location results. Campaign suggestions are hypotheses based on English text. Dynamic content can be missed. Lookalike checks via DNSniffer are opt-in. The browser also checks the Money-Leaks dataset on Hugging Face, and public email policy indicators from Google Public DNS. These are independent, best-effort requests. A missing result is not a negative assessment. Reports are transient. Uploaded homepage HTML, Lighthouse JSON, Business Profile reviews and sales figures are processed in the tab.

Optional public build settings are exposed in client code. Use only browser keys with website and API restrictions, never private credentials. Set limits and review billing before enabling Google services. The Pages build reads these repository Actions variables on its next deployment.

- `VITE_MAPS_BROWSER_KEY` enables [Maps JavaScript and Places API (New) text search](https://developers.google.com/maps/documentation/javascript/place-search). The search uses a public name and location where available, then retries by hostname if no website matches. Only one exact website match is accepted. Without a match or key, use a manual count and average or [Business Profile reviews JSON](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list). Sample feedback counts are limited to the rows supplied.
- `VITE_PAGESPEED_BROWSER_KEY` optionally supplies a key for [PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/get-started). Requests without a key may encounter shared quotas. Import a matching Lighthouse JSON file if a test is unavailable.

The printable report includes the available sections, even when the on-screen filter is active. CSV excludes Google Maps API ratings. The check covers homepage quality, selected business integrations and public trust signals. It does not certify site safety or establish fraud.

### Rule-based business audits

The same page has a **Try a sample roofing audit** button and a **Use my data only** option. Both skip automatic provider calls. No AI service, account or model is required. The report uses local TypeScript functions and the existing calculator definitions. Software scenarios use USD. Use the existing calculator pages for alternative currencies.

- The profile checklist needs a comparison count, a reply sample and a listing assessment for a score. Each criterion contributes one third. This is a local screening convention. No Google ranking or revenue loss is inferred.
- The checklist in `src/lib/businessAudit.ts` maps supplied answers and provider signals to 16 workflows. Opening an offer or tool is optional. Only estimates with all fields provided and in range appear. Treat estimates as separate scenarios.
- Run a tool in its dialog. When a result supports **Review for audit**, inspect the suggested text. For other workflows enter the summary manually. Only the approved text goes into the report. Individual lookup and download tools still have their own external requirements.
- The PDF defaults to hiding suggested links. The worksheet includes named models when added. Outreach drafts and the optional service fee stay out of both PDF and CSV. No messages are sent. Export before navigating away or resetting the form.

Run `npm test` when adding an offer or tool. Coverage checks require each ID to be mapped and every model to produce a valid report.

## Video and event reporting

ReportPromo exports 15-second vertical clips in the browser. The Walkthrough uses the scripts in `src/lib/promoTemplates.ts` and the renderer in `src/lib/promoWalkthrough.ts`. Check the editable script and preview before sharing. Only supply aggregate results and public search terms. Keep contact records and private URLs out of video copy.

Tool events stay in the local dataLayer queue. Only the event and page ID are recorded. The adapter respects Do Not Track and Global Privacy Control.
