export interface CrewScenario {
  people: number;
  coordination: number;
  onboarding: number;
}

export function estimateCrew(work: number, productiveHours: number, paidHours: number, hourlyCost: number, crew: CrewScenario) {
  const capacity = crew.people * productiveHours - crew.coordination;
  if (capacity <= 0) return null;
  const workdays = (work + crew.onboarding) / capacity;
  return { capacity, workdays, laborCost: workdays * crew.people * paidHours * hourlyCost };
}

/** Finish date on a Monday–Friday calendar, counting the first working day. */
export function crewFinishDate(start: string, workdays: number): string {
  const date = new Date(start + 'T00:00:00Z');
  if (date.getUTCDay() === 6) date.setUTCDate(date.getUTCDate() + 2);
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate() + 1);
  const nearest = Math.round(workdays);
  const days = Math.max(0, (Math.abs(workdays - nearest) <= Number.EPSILON * Math.max(1, workdays) * 4
    ? nearest : Math.ceil(workdays)) - 1);
  const weeks = Math.floor(days / 5);
  const rest = days % 5;
  date.setUTCDate(date.getUTCDate() + weeks * 7 + rest + (date.getUTCDay() + rest > 5 ? 2 : 0));
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
    : 'Outside calendar range';
}
