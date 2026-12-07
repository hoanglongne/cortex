/**
 * "Kế hoạch nếu… thì…" (issue #283, supabase/migrations/0012_buddy_features.sql).
 * I name when I will study ("sau bữa tối, 20:30") and may pick one buddy as my
 * watcher. If I skip two full days, the watcher can send me one nudge a day;
 * I can mute nudges. This file: the calls and the pure parts. Unit tested.
 */
import { getSupabaseClient } from './supabase';

export type Cue = 'wake' | 'lunch' | 'commute' | 'dinner' | 'bed';
export const CUES: { id: Cue; label: string; time: string }[] = [
    { id: 'wake', label: 'Sau khi thức dậy', time: '07:00' },
    { id: 'lunch', label: 'Sau bữa trưa', time: '12:30' },
    { id: 'commute', label: 'Trên đường đi', time: '17:30' },
    { id: 'dinner', label: 'Sau bữa tối', time: '20:00' },
    { id: 'bed', label: 'Trước khi ngủ', time: '22:00' },
];
export const cueLabel = (id: string) => CUES.find((c) => c.id === id)?.label ?? id;
export const MISSED_TO_NUDGE = 2;

export interface MyPlan {
    cue: Cue;
    at_time: string;
    watcher: string | null;
    watcher_name: string | null;
    muted: boolean;
}
export interface PlanView {
    plan: MyPlan | null;
    nudge: { from_name: string | null; day: string } | null;
    returned: number;
}
export interface Watched {
    user_id: string;
    name: string | null;
    cue: Cue;
    at_time: string;
    missed: number | null;
    muted: boolean;
    nudged_today: boolean;
}

const MESSAGES: Record<string, string> = {
    'not buddies': 'Chỉ chọn được bạn học của mình.',
    'bad plan': 'Kế hoạch chưa hợp lệ. Chọn lại giờ và lúc học nhé.',
    'not watching': 'Bạn không phải người theo dõi của bạn này.',
    'not missed': 'Bạn ấy chưa lỡ đủ 2 ngày.',
    'nudges muted': 'Bạn ấy đã tắt nhắc.',
    'nudged today': 'Hôm nay bạn đã nhắc rồi. Mai nhắc tiếp nhé.',
    'no plan': 'Bạn chưa đặt kế hoạch.',
};
export function planMessage(raw: string): string {
    const key = Object.keys(MESSAGES).find((k) => raw.includes(k));
    return key ? MESSAGES[key] : raw;
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Cần đăng nhập và có mạng.');
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(planMessage(error.message));
    return data as T;
}

export const planGet = () => rpc<PlanView>('plan_get');
export const planSet = (cue: Cue, time: string, watcher: string | null) => rpc<{ ok: boolean }>('plan_set', { p_cue: cue, p_time: time, p_watcher: watcher });
export const planClear = () => rpc<{ ok: boolean }>('plan_clear');
export const planMute = (muted: boolean) => rpc<{ ok: boolean }>('plan_mute', { p_muted: muted });
export const planWatch = () => rpc<Watched[]>('plan_watch');
export const planNudge = (userId: string) => rpc<{ ok: boolean }>('plan_nudge', { p_user: userId });

/** "Nếu sau bữa tối thì mình học Lexica lúc 20:00." */
export const planSentence = (p: Pick<MyPlan, 'cue' | 'at_time'>) => `Nếu ${cueLabel(p.cue).toLowerCase()} thì mình học Lexica lúc ${p.at_time}.`;

export const validTime = (t: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
