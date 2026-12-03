export type Workstream = 'phong_van' | 'noi_dung' | 'giao_vien' | 'san_pham' | 'khac';
export type Stage = 'danh_sach' | 'da_moi' | 'da_pv' | 'dang_dung' | 'da_bo' | 'tu_choi';
export type Signal = 'tich_cuc' | 'trung_tinh' | 'tieu_cuc';
export type Platform = 'facebook' | 'tiktok' | 'threads' | 'khac';
export type Source = 'pv' | 'fb' | 'gv' | 'tt' | 'th' | 'khac';
export type DecisionGroup = 'dinh_vi' | 'gia' | 'paywall' | 'san_pham' | 'kenh' | 'van_hanh' | 'khac';

export interface Weekly {
    product: string;
    week_start: string;
    interviews: number;
    active_3plus: number | null;
    d1_rate: number | null;
    d7_rate: number | null;
    teachers: number;
    hours: number | null;
    spent_vnd: number;
    notes: string | null;
}

export interface Task {
    id: string;
    product: string;
    week_start: string;
    title: string;
    workstream: Workstream;
    done: boolean;
    done_at: string | null;
    sort: number;
}

export interface Person {
    id: string;
    product: string;
    code: string | null;
    name: string;
    contact: string | null;
    segment: 'b2c' | 'gv';
    source: Source;
    consent_msg: boolean;
    stage: Stage;
    invited_at: string | null;
    interview1_at: string | null;
    interview2_at: string | null;
    sessions: number;
    has_account: boolean;
    last_study: string | null;
    msg1_at: string | null;
    msg2_at: string | null;
    stop_messages: boolean;
    signal: Signal | null;
    willing_trial: boolean | null;
    gift_vnd: number;
    price_reaction: string | null;
    quit_reason: string | null;
    notes: string | null;
}

export interface Post {
    id: string;
    product: string;
    platform: Platform;
    posted_at: string;
    title: string;
    url: string | null;
    views: number | null;
    clicks: number | null;
    comments: number | null;
    signups: number | null;
    notes: string | null;
}

export interface Decision {
    id: string;
    product: string;
    title: string;
    context: string | null;
    due: string | null;
    status: 'mo' | 'da_chot';
    decision: string | null;
    decided_at: string | null;
    grp: DecisionGroup;
    /** The document (or conversation) the decision came from. */
    source: string | null;
    sort: number;
}

/** What /api/posthog returns. */
export type LiveNumbers =
    | { connected: false; reason: string }
    | {
          connected: true;
          fetchedAt: string;
          started: number;
          active3plus: number;
          d1: { cohort: number; back: number };
          d7: { cohort: number; back: number };
          error?: string;
      };
