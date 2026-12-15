/** A figure that counts up from 0, when the value is a plain number (maybe with a sign before or a unit after, and , or . between thousands). Anything else stays as it is. */
export function countUp(value: string, t: number, from: number, dur = 0.8): string {
    const m = value.match(/^(\D*?)(\d{1,3}(?:([.,])\d{3})*|\d+)(\D*)$/);
    if (!m) return value;
    const sep = m[3];
    const n = Number(sep ? m[2].split(sep).join('') : m[2]);
    if (!Number.isFinite(n)) return value;
    const k = Math.min(1, Math.max(0, (t - from) / dur));
    const eased = 1 - (1 - k) ** 3;
    const now = String(Math.round(n * eased));
    const grouped = sep ? now.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : now;
    return `${m[1]}${grouped}${m[4]}`;
}
