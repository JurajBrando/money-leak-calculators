type ToolEvent = 'tool_completed' | 'tool_downloaded' | 'offer_clicked';

export function trackTool(event: ToolEvent, tool: string) {
  // A local queue for an analytics adapter. Inputs and report contents stay out of it.
  const analytics = window as Window & { dataLayer?: Record<string, string>[] };
  (analytics.dataLayer ??= []).push({ event, tool });
}
