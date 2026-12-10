type JsonObject = Record<string, unknown>;
type Area = 'Speed' | 'Accessibility';

interface Fix {
  area: Area;
  id: string;
  title: string;
  action: string;
  evidence: string;
  savingMs: number;
  savingBytes: number;
  impact: number;
}

const object = (value: unknown): JsonObject =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : {};
const string = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const number = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : 0;
const score = (value: unknown) => typeof value === 'number' && value >= 0 && value <= 1 ? value : null;
const plainText = (value: unknown) => string(value).replace(/\s*\[Learn more[^\]]*\]\([^)]+\)\.?/gi, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();

const actions: Record<string, string> = {
  'render-blocking-insight': 'Defer scripts and styles that are unnecessary for the initial view. Keep critical styles available before first paint.',
  'render-blocking-resources': 'Defer noncritical scripts and styles. Keep critical styles available before first paint.',
  'image-delivery-insight': 'Resize and compress the flagged images, and serve responsive image sizes.',
  'properly-size-images': 'Serve image sizes that match the rendered dimensions, using responsive image sources where appropriate.',
  'unused-javascript': 'Remove unused code and split features so the landing page loads only what it needs.',
  'largest-contentful-paint-element': 'Find the largest element shown in the audit. Prioritize its image or font, then inspect server response and render delays.',
  'uses-long-cache-ttl': 'Set a longer cache lifetime for static assets that use versioned filenames.',
  'cache-insight': 'Set a longer cache lifetime for static assets that use versioned filenames.',
  'lcp-discovery-insight': 'Make the main content image discoverable in the initial HTML. Remove lazy loading from it and consider fetchpriority="high".',
  'cls-culprits-insight': 'Reserve space for images, embeds and banners before they load. Check the elements listed in the original audit.',
  'color-contrast': 'Increase the contrast of the flagged text and its background, including in interactive states.',
  'image-alt': 'Give meaningful images useful alternative text and mark decorative images with empty alt text.',
  'button-name': 'Give each flagged button a visible label or a descriptive accessible name.',
  'link-name': 'Give each flagged link a descriptive accessible name that explains where it goes.',
  'label': 'Associate each flagged input with a visible label, using matching for and id attributes where applicable.',
};

const metrics = new Set(['first-contentful-paint','largest-contentful-paint','speed-index','total-blocking-time','cumulative-layout-shift','interactive','first-meaningful-paint','max-potential-fid','observed-largest-contentful-paint']);
const ignoredModes = new Set(['not-applicable', 'notApplicable', 'error', 'manual']);
const numericLabel = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

export function readLandingPageReport(source: unknown) {
  const wrapper = object(source);
  const report = object(wrapper.lighthouseResult ?? wrapper.lhr ?? source);
  const audits = object(report.audits);
  const categories = object(report.categories);
  const speed = object(categories.performance);
  const accessibility = object(categories.accessibility);
  const refs = (category: JsonObject) => Array.isArray(category.auditRefs) ? category.auditRefs.map(object) : [];
  if (!Object.keys(audits).length || (!refs(speed).length && !refs(accessibility).length)) {
    throw new Error('Choose a Lighthouse JSON report with Performance or Accessibility selected.');
  }
  if (string(object(report.runtimeError).code)) {
    throw new Error('Lighthouse could not complete this audit. Run it again and save the new JSON report.');
  }

  function collect(category: JsonObject, area: Area) {
    const fixes: Fix[] = [];
    const checked = new Set<string>();
    for (const ref of refs(category)) {
      const id = string(ref.id);
      if (!id || checked.has(id) || !Object.hasOwnProperty.call(audits, id)) continue;
      checked.add(id);
      const audit = object(audits[id]);
      const mode = string(audit.scoreDisplayMode);
      const value = score(audit.score);
      if (ignoredModes.has(mode) || (area === 'Speed' && metrics.has(id))) continue;
      const details = object(audit.details);
      const savingMs = Math.max(0, number(details.overallSavingsMs), Object.values(object(audit.metricSavings)).reduce<number>((max, value) => Math.max(max, number(value)), 0));
      const savingBytes = Math.max(0, number(details.overallSavingsBytes));
      const failing = value !== null && value < (area === 'Speed' ? .9 : 1);
      if (!failing && (area === 'Accessibility' || !(savingMs || savingBytes) || value === 1)) continue;

      const evidence = [
        savingMs ? 'Up to ' + numericLabel.format(savingMs) + ' ms estimated' : '',
        savingBytes ? numericLabel.format(savingBytes / 1024) + ' KiB estimated' : '',
        !savingMs && !savingBytes ? string(audit.displayValue) : '',
      ].filter(Boolean);
      const items = Array.isArray(details.items) ? details.items.length : 0;
      if (area === 'Accessibility' && items) evidence.push(items + (items === 1 ? ' affected element' : ' affected elements'));
      if (!evidence.length && value !== null) evidence.push('Audit score ' + Math.round(value * 100) + '/100');
      fixes.push({
        area, id, title: string(audit.title) || id,
        action: (Object.hasOwnProperty.call(actions, id) ? actions[id] : plainText(audit.description)) || 'Review this audit and its affected elements in the original Lighthouse report.',
        evidence: evidence.join(' · ') || 'See original Lighthouse report',
        savingMs, savingBytes, impact: (1 - (value ?? 1)) * Math.max(1, number(ref.weight)),
      });
    }
    return fixes.sort((a, b) => b.savingMs - a.savingMs || b.savingBytes - a.savingBytes || b.impact - a.impact || a.id.localeCompare(b.id));
  }

  const settings = object(report.configSettings);
  const device = string(settings.formFactor ?? settings.emulatedFormFactor).toLowerCase();
  const url = string(report.finalDisplayedUrl || report.finalUrl || report.requestedUrl);
  const date = string(report.fetchTime).slice(0, 10);
  return {
    fixes: [...collect(speed, 'Speed'), ...collect(accessibility, 'Accessibility')],
    performanceScore: score(speed.score),
    accessibilityScore: score(accessibility.score),
    hasPerformance: refs(speed).length > 0,
    hasAccessibility: refs(accessibility).length > 0,
    device: device === 'mobile' ? 'Mobile' : device === 'desktop' ? 'Desktop' : 'Device not specified',
    url,
    date,
  };
}
