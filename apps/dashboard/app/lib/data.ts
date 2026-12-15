'use client';

import { useCallback, useEffect, useState } from 'react';
import { getSupabase } from './supabase';
import type { LiveNumbers } from './types';

export type Table = 'dash_weekly' | 'dash_tasks' | 'dash_people' | 'dash_posts' | 'dash_decisions' | 'dash_channels' | 'dash_content' | 'dash_quotes' | 'dash_video_presets';

function db() {
    const s = getSupabase();
    if (!s) throw new Error('Thiếu cấu hình Supabase');
    return s;
}

/** All rows of a table for one product, re-fetched with `reload()`. */
export function useRows<T>(table: Table, product: string, order: { column: string; ascending?: boolean }) {
    const [rows, setRows] = useState<T[] | null>(null);
    const [error, setError] = useState('');
    const [tick, setTick] = useState(0);

    useEffect(() => {
        let cancelled = false;
        db()
            .from(table)
            .select('*')
            .eq('product', product)
            .order(order.column, { ascending: order.ascending ?? true })
            .then(({ data, error: e }) => {
                if (cancelled) return;
                if (e) setError(e.message);
                else {
                    setError('');
                    setRows((data ?? []) as T[]);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [table, product, order.column, order.ascending, tick]);

    const reload = useCallback(() => setTick(t => t + 1), []);
    return { rows, setRows, error, reload };
}

export async function insertRow(table: Table, row: Record<string, unknown>) {
    const { error } = await db().from(table).insert(row);
    if (error) throw new Error(error.message);
}

/** Insert one row and return its id. */
export async function insertRowId(table: Table, row: Record<string, unknown>): Promise<string> {
    const { data, error } = await db().from(table).insert(row).select('id').single();
    if (error) throw new Error(error.message);
    return (data as { id: string }).id;
}

export async function updateRow(table: Table, id: string, patch: Record<string, unknown>) {
    const extra = table === 'dash_people' || table === 'dash_content' ? { updated_at: new Date().toISOString() } : {};
    const { error } = await db().from(table).update({ ...patch, ...extra }).eq('id', id);
    if (error) throw new Error(error.message);
}

export async function deleteRow(table: Table, id: string) {
    const { error } = await db().from(table).delete().eq('id', id);
    if (error) throw new Error(error.message);
}

export async function upsertWeekly(row: Record<string, unknown>) {
    const { error } = await db()
        .from('dash_weekly')
        .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: 'product,week_start' });
    if (error) throw new Error(error.message);
}

/** Live PostHog numbers through the server route (the API key never reaches the browser). */
export function useLive(product: string) {
    const [live, setLive] = useState<LiveNumbers | null>(null);
    useEffect(() => {
        let cancelled = false;
        (async () => {
            const { data } = await db().auth.getSession();
            const token = data.session?.access_token;
            if (!token) return;
            try {
                const res = await fetch(`/api/posthog?product=${encodeURIComponent(product)}`, {
                    headers: { authorization: `Bearer ${token}` },
                });
                const body = (await res.json()) as LiveNumbers;
                if (!cancelled) setLive(res.ok ? body : { connected: false, reason: `Lỗi ${res.status}` });
            } catch {
                if (!cancelled) setLive({ connected: false, reason: 'Không gọi được server' });
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [product]);
    return live;
}
