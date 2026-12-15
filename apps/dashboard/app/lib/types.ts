export type Workstream = 'phong_van' | 'noi_dung' | 'giao_vien' | 'san_pham' | 'khac';
export type Stage = 'danh_sach' | 'da_moi' | 'da_pv' | 'dang_dung' | 'da_bo' | 'tu_choi';
export type Signal = 'tich_cuc' | 'trung_tinh' | 'tieu_cuc';
export type Platform = 'facebook' | 'tiktok' | 'threads' | 'youtube' | 'instagram' | 'khac';
export type Source = 'pv' | 'fb' | 'gv' | 'tt' | 'th' | 'yt' | 'ig' | 'khac';
export type ContentFormat = 'bai_viet' | 'anh' | 'video_ngan' | 'video_dai';
export type ContentStatus = 'y_tuong' | 'dang_lam' | 'cho_duyet' | 'san_sang' | 'da_dang' | 'luu_tru';
export type ChannelKind = 'nhom' | 'trang' | 'tai_khoan' | 'kenh';
export type ChannelStatus = 'thu' | 'dang_dung' | 'dung';
export type QuoteKind = 'comment' | 'phong_van' | 'tin_nhan' | 'khac';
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
    /** The piece this is a publication of, and where it went. */
    content_id: string | null;
    channel_id: string | null;
    /** len_lich: planned for posted_at; da_dang: published on posted_at. */
    status: 'len_lich' | 'da_dang';
    shares: number | null;
    saves: number | null;
    /** Videos: average % of the video watched. */
    watch_pct: number | null;
}

export interface Channel {
    id: string;
    product: string;
    platform: Platform;
    kind: ChannelKind;
    name: string;
    url: string | null;
    allows_link: boolean | null;
    rules: string | null;
    status: ChannelStatus;
    notes: string | null;
}

export interface ChecklistItem {
    label: string;
    done: boolean;
}

export interface Content {
    id: string;
    product: string;
    title: string;
    format: ContentFormat;
    status: ContentStatus;
    pillar: string | null;
    hook: string | null;
    body: string | null;
    script: string | null;
    cta: string | null;
    assets: string | null;
    card_refs: string | null;
    duration_sec: number | null;
    checklist: ChecklistItem[];
    parent_id: string | null;
    due: string | null;
    notes: string | null;
    /** What was asked of the AI that writes the script (migration 0008) */
    brief?: string | null;
    /** Change requests after the preview (migration 0008) */
    revisions?: { id: string; text: string; done: boolean }[];
    versions?: { at: string; script: string }[];
    preset_id?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Quote {
    id: string;
    product: string;
    text: string;
    kind: QuoteKind;
    post_id: string | null;
    person_id: string | null;
    theme: string | null;
    said_at: string;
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
