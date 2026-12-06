import type { Forecast } from '@cortex/classroom-lexica';
import { api } from './supabase';
import type { ForecastItem } from './forecasts';

/**
 * The forecasts Teach shows are logged (migration 0007) so the thresholds in
 * packages/classroom-lexica/forecast.ts can be tuned with numbers: what was shown, and whether the
 * teacher marked it done or wrong. Best effort: a failure here is never shown to the teacher.
 */
const KEY = 'teach-forecast-logged';

/** What "Vì sao?" says and the title: the numbers a forecast rests on, as text. */
export const detailOf = (f: Forecast) => ({ title: f.title, why: f.why.slice(0, 6) });

/** Keys ("class:user:kind") already sent today, so opening Hôm nay again does not send them again. */
function sentToday(day: string): Set<string> {
    try {
        const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { day: string; keys: string[] } | null;
        return raw?.day === day ? new Set(raw.keys) : new Set();
    } catch {
        return new Set();
    }
}

export function logShown(items: readonly ForecastItem[], day: string): void {
    const sent = sentToday(day);
    const fresh = items.filter((i) => !sent.has(i.key));
    if (fresh.length === 0) return;
    const byClass = new Map<string, ForecastItem[]>();
    for (const i of fresh) byClass.set(i.classId, [...(byClass.get(i.classId) ?? []), i]);
    for (const [classId, list] of byClass) {
        void api
            .logForecasts(classId, list.slice(0, 100).map((i) => ({ user_id: i.userId, kind: i.forecast.kind, urgency: i.forecast.urgency, detail: detailOf(i.forecast) })))
            .then(() => {
                list.forEach((i) => sent.add(i.key));
                try {
                    localStorage.setItem(KEY, JSON.stringify({ day, keys: [...sent] }));
                } catch {
                    // Private mode: it may be sent again
                }
            })
            .catch(() => undefined);
    }
}

export function logResolved(classId: string, userId: string, kind: string, resolution: 'done' | 'wrong'): void {
    void api.resolveForecast(classId, userId, kind, resolution).catch(() => undefined);
}
