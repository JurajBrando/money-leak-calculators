type ToolEvent = 'tool_completed' | 'csv_downloaded' | 'report_printed' | 'offer_clicked';

export function analyticsPage() {
  if (typeof document === 'undefined') return;
  return document.querySelector<HTMLElement>('main[data-analytics-page]')?.dataset.analyticsPage;
}

export function trackTool(event: ToolEvent, tool = analyticsPage()) {
  if (typeof window === 'undefined' || !tool || !/^[a-z0-9][a-z0-9-]{0,69}$/.test(tool)) return;
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (browser.globalPrivacyControl || ['1', 'yes'].includes(browser.doNotTrack ?? '')) return;

  const analytics = window as Window & { dataLayer?: Record<string, string>[] };
  (analytics.dataLayer ??= []).push({ event, tool });
}
