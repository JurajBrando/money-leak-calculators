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
