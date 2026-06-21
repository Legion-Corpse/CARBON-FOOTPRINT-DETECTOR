/**
 * ISO date (YYYY-MM-DD) of the Monday that starts the week containing `date`.
 * Used as the stable key for weekly check-ins so re-submitting in the same week
 * overwrites rather than duplicates.
 */
export function weekOf(date: Date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay(); // 0 = Sun … 6 = Sat
  const diff = (day === 0 ? -6 : 1) - day; // shift back to Monday
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}
