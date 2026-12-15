/**
 * Lexica Plus (docs/LEXICA_PLUS_PLAN.md): prepaid periods bought through PayOS.
 * The server decides who has Plus (the AI limits check it there); the app only
 * shows it. Nothing here is a secret: prices come from the API's offer.
 */
import { useEffect, useState } from 'react';
import { CORTEX_API_URL } from './cortexConfig';
import { authHeaders, getCortexAuth } from './cortexAuth';

export interface PlusPlan {
    id: 'm1' | 'm3' | 'y1' | 'founder' | 'test';
    amount: number;
    days: number;
    name: string;
    /** Founder places left */
    left?: number;
}

export interface PlusOffer {
    /** Payments are set up on the server */
    open: boolean;
    plans: PlusPlan[];
}

export interface PlusStatus {
    plus: boolean;
    until: string | null;
    founder: boolean;
    /** Plus comes from being in a class (no end date) */
    via_class?: boolean;
}

/** New AI results a day (same numbers as the API's ai-quota.ts). */
export const AI_LIMITS = [
    { label: 'Bài đọc viết riêng cho từ của bạn', free: 2, plus: 5 },
    { label: 'AI chữa câu của bạn', free: 5, plus: 30 },
    { label: 'Nhận dạng giọng trên máy chủ', free: 10, plus: 50 },
    { label: 'Giọng tự nhiên cho câu chưa có sẵn', free: 0, plus: 50 },
] as const;

export const formatVnd = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

/** Per month, for a plan longer than a month (rounded to the thousand). */
export function perMonth(p: PlusPlan): number | null {
    if (p.days < 60) return null;
    return Math.round((p.amount / (p.days / 30.4)) / 1000) * 1000;
}

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const DAY_MS = 86_400_000;
/** Plus runs out within this many days: the one reminder the learner gets (plan §4). */
export const EXPIRY_DAYS = 3;

/** Whole days left until `until` (rounded up; 0 when it has passed). */
export function daysLeft(until: string | null, now = Date.now()): number {
    const end = until ? Date.parse(until) : NaN;
    return Number.isFinite(end) ? Math.max(0, Math.ceil((end - now) / DAY_MS)) : 0;
}

/** True when Plus is on and ends in EXPIRY_DAYS days or fewer. */
export function expiresSoon(s: PlusStatus | null, now = Date.now()): boolean {
    if (!s?.plus) return false;
    const left = daysLeft(s.until, now);
    return left > 0 && left <= EXPIRY_DAYS;
}

let offerOnce: Promise<PlusOffer | null> | null = null;

/** What is on sale. Asked once per visit. */
export function plusOffer(): Promise<PlusOffer | null> {
    if (!CORTEX_API_URL) return Promise.resolve(null);
    offerOnce ??= fetch(`${CORTEX_API_URL}/v1/plus/offer`)
        .then((r) => (r.ok ? (r.json() as Promise<PlusOffer>) : null))
        .catch(() => null)
        .then((o) => {
            if (!o) offerOnce = null;
            return o;
        });
    return offerOnce;
}

/** True once Plus is on sale (payments set up on the server); false until then and offline. */
export function usePlusOpen(): boolean {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        let live = true;
        void plusOffer().then((o) => live && setOpen(Boolean(o?.open)));
        return () => {
            live = false;
        };
    }, []);
    return open;
}

const CACHE = 'lexica-plus';

/** The last status seen on this device, to show at once (the server is asked again). */
export function cachedPlus(): PlusStatus | null {
    try {
        const raw = localStorage.getItem(CACHE);
        return raw ? (JSON.parse(raw) as PlusStatus) : null;
    } catch {
        return null;
    }
}

/** My Plus, from the server. Null when not signed in or offline. */
export async function myPlus(): Promise<PlusStatus | null> {
    if (!CORTEX_API_URL) return null;
    const auth = await getCortexAuth().catch(() => null);
    if (!auth) return null;
    try {
        const res = await fetch(`${CORTEX_API_URL}/v1/plus/me`, { headers: authHeaders(auth) });
        if (!res.ok) return null;
        const s = (await res.json()) as PlusStatus;
        try {
            localStorage.setItem(CACHE, JSON.stringify(s));
        } catch {
            // Private mode: asked again next time
        }
        return s;
    } catch {
        return null;
    }
}

/** The learner's Plus: the saved one at once, then the server's. Null until known (and when signed out). */
export function usePlusStatus(): PlusStatus | null {
    const [status, setStatus] = useState<PlusStatus | null>(null);
    useEffect(() => {
        let live = true;
        // The saved one first (it may be a little old), then the server's.
        void Promise.resolve(cachedPlus()).then((c) => live && c && setStatus((now) => now ?? c));
        void myPlus().then((s) => live && s && setStatus(s));
        return () => {
            live = false;
        };
    }, []);
    return status;
}

export type CheckoutResult = { url: string; order: number } | { error: 'signin' | 'closed' | 'soldout' | 'busy' | 'failed' };

/** A payment link for a plan; the caller sends the learner there. */
export async function startCheckout(plan: PlusPlan['id']): Promise<CheckoutResult> {
    if (!CORTEX_API_URL) return { error: 'closed' };
    const auth = await getCortexAuth().catch(() => null);
    if (!auth) return { error: 'signin' };
    try {
        const res = await fetch(`${CORTEX_API_URL}/v1/plus/checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders(auth) },
            body: JSON.stringify({ plan }),
        });
        if (res.status === 401 || res.status === 403) return { error: 'signin' };
        if (res.status === 410) return { error: 'soldout' };
        if (res.status === 429) return { error: 'busy' };
        if (res.status === 503) return { error: 'closed' };
        if (!res.ok) return { error: 'failed' };
        const body = (await res.json()) as { checkoutUrl?: string; orderCode?: number };
        if (!body.checkoutUrl?.startsWith('https://')) return { error: 'failed' };
        return { url: body.checkoutUrl, order: body.orderCode ?? 0 };
    } catch {
        return { error: 'failed' };
    }
}
