/** Weeks start on Monday, in local time. Dates travel as 'YYYY-MM-DD' strings. */

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(d: Date): string {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISODate(s: string): Date {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
}

/** The Monday of the week that contains `d`. */
export function mondayOf(d: Date): string {
    const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dow = (copy.getDay() + 6) % 7; // Monday = 0
    copy.setDate(copy.getDate() - dow);
    return toISODate(copy);
}

export function addDays(iso: string, days: number): string {
    const d = parseISODate(iso);
    d.setDate(d.getDate() + days);
    return toISODate(d);
}

export const addWeeks = (iso: string, weeks: number) => addDays(iso, weeks * 7);

/** Whole days from `from` to `to` (both 'YYYY-MM-DD'); negative if `to` is earlier. */
export function daysBetween(from: string, to: string): number {
    return Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000);
}

/** "30/11 – 06/12" */
export function weekLabel(monday: string): string {
    const a = parseISODate(monday);
    const b = parseISODate(addDays(monday, 6));
    return `${pad(a.getDate())}/${pad(a.getMonth() + 1)} – ${pad(b.getDate())}/${pad(b.getMonth() + 1)}`;
}

/** "02/12" */
export function shortDate(iso: string | null | undefined): string {
    if (!iso) return '–';
    const d = parseISODate(iso);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
}
