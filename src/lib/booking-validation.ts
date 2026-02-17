export function parseDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isValidDateRange(startAt: string, endAt: string) {
  const start = parseDate(startAt);
  const end = parseDate(endAt);
  if (!start || !end) return false;
  const diffMs = end.getTime() - start.getTime();
  return diffMs >= 60 * 60 * 1000;
}

export function rangesOverlap(startA: Date, endA: Date, startB: Date, endB: Date) {
  return startA < endB && endA > startB;
}
