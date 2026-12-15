'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileDown, Loader2, Play, RotateCw, Trash2 } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { shortDate } from '../lib/week';
import { Button, ErrorLine, inputCls } from '../components/ui';
import { clipName, CLIP_EXT, getClipBlob } from '../lib/clips';
import type { Scene } from '../lib/script';
import { lintScript } from '../lib/script-lint';

const BUCKET = 'dash-video';
const POLL_MS = 8000;

export type VideoJob = {
    id: string;
    product: string;
    content_id: string | null;
    title: string;
    size: '9:16' | '16:9' | '1:1';
    recording: string | null;
    status: 'cho' | 'dang_dung' | 'xong' | 'loi';
    error: string | null;
    warnings: string[];
    outputs: { mp4?: string; srt?: string; cover?: string };
    seconds: number | null;
    run_url: string | null;
    created_at: string;
    started_at: string | null;
    finished_at: string | null;
};

const STATUS: Record<VideoJob['status'], { label: string; cls: string }> = {
    cho: { label: 'Chờ GitHub nhận', cls: 'bg-surface-2' },
    dang_dung: { label: 'Đang dựng…', cls: 'bg-sky' },
    xong: { label: 'Xong', cls: 'bg-lime' },
    loi: { label: 'Lỗi', cls: 'bg-rose' },
};

const SIZES = [
    ['9:16', 'Dọc 9:16 (TikTok, Reels)'],
    ['16:9', 'Ngang 16:9 (YouTube)'],
    ['1:1', 'Vuông 1:1'],
] as const;

function db() {
    const s = getSupabase();
    if (!s) throw new Error('Thiếu cấu hình Supabase');
    return s;
}

async function authHeader(): Promise<Record<string, string>> {
    const { data } = await db().auth.getSession();
    return data.session ? { authorization: `Bearer ${data.session.access_token}` } : {};
}

/** How long the build took on GitHub (from start to finish), e.g. "4 phút 12 giây"; empty while it runs or without both times */
export function took(j: Pick<VideoJob, 'started_at' | 'finished_at' | 'status'>): string {
    if (j.status !== 'xong' || !j.started_at || !j.finished_at) return '';
    const sec = Math.round((Date.parse(j.finished_at) - Date.parse(j.started_at)) / 1000);
    if (!(sec >= 0)) return '';
    return sec >= 60 ? `${Math.floor(sec / 60)} phút ${sec % 60} giây` : `${sec} giây`;
}

const clock = (iso: string) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

/**
 * "Để máy dựng": build on GitHub Actions from here (upload the voice, press the button,
 * download the result), or run the same tool on your own computer.
 */
export function MachineBuild({
    contentId,
    product,
    title,
    name,
    pieces,
    scenes,
    packageText,
    onPackage,
}: {
    contentId: string;
    product: string;
    title: string;
    name: string;
    pieces: number;
    scenes: Scene[];
    packageText: () => string;
    onPackage: () => void;
}) {
    const [jobs, setJobs] = useState<VideoJob[]>([]);
    const [file, setFile] = useState<File | null>(null);
    const [music, setMusic] = useState<File | null>(null);
    const [size, setSize] = useState<VideoJob['size']>('9:16');
    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');
    const [configured, setConfigured] = useState<boolean | null>(null);
    const [check, setCheck] = useState('');
    const [copied, setCopied] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const musicRef = useRef<HTMLInputElement>(null);

    const load = useCallback(async () => {
        const { data, error: e } = await db().from('dash_video_jobs').select('*').eq('content_id', contentId).order('created_at', { ascending: false }).limit(5);
        if (e) setError(e.message.includes('dash_video_jobs') ? 'Chưa có bảng dash_video_jobs: chạy migration 0006 trong Supabase SQL Editor.' : e.message);
        else setJobs((data ?? []) as VideoJob[]);
    }, [contentId]);

    useEffect(() => {
        void load();
        void (async () => {
            try {
                const res = await fetch('/api/video', { headers: await authHeader() });
                if (res.ok) setConfigured(((await res.json()) as { configured: boolean }).configured);
                else {
                    // Not the same as "no token": the check itself failed
                    setConfigured(null);
                    setCheck(
                        res.status === 403
                            ? 'Không kiểm tra được cấu hình: trang này chưa nhận ra bạn là admin (thử đăng nhập lại).'
                            : res.status === 404
                              ? 'Không kiểm tra được cấu hình: bản đang chạy chưa có /api/video (chờ Vercel deploy xong bản mới).'
                              : `Không kiểm tra được cấu hình (lỗi ${res.status}).`,
                    );
                }
            } catch {
                setConfigured(null);
                setCheck('Không kiểm tra được cấu hình: không gọi được server.');
            }
        })();
    }, [load]);

    // Tell the user when a build ends: tab title always, a browser notification if they allowed it
    const seen = useRef<Record<string, VideoJob['status']>>({});
    useEffect(() => {
        const prev = seen.current;
        for (const j of jobs) {
            const was = prev[j.id];
            if ((was === 'cho' || was === 'dang_dung') && (j.status === 'xong' || j.status === 'loi')) {
                const msg = j.status === 'xong' ? `Video xong: ${j.title}` : `Video lỗi: ${j.title}`;
                const old = document.title;
                document.title = `${j.status === 'xong' ? '✓' : '✗'} ${msg}`;
                const back = () => {
                    document.title = old;
                    window.removeEventListener('focus', back);
                };
                window.addEventListener('focus', back);
                try {
                    if ('Notification' in window && Notification.permission === 'granted') new Notification(msg);
                } catch {
                    // Ignore: the tab title already says it.
                }
            }
            prev[j.id] = j.status;
        }
    }, [jobs]);

    // Ask again every few seconds while a build is waiting or running
    const active = jobs.some(j => j.status === 'cho' || j.status === 'dang_dung');
    useEffect(() => {
        if (!active) return;
        const t = setInterval(() => void load(), POLL_MS);
        return () => clearInterval(t);
    }, [active, load]);

    /** The clips the script names: [stored name, saved or not] */
    const clipsUsed = () => {
        const names = new Set<string>();
        for (const sc of scenes) if (sc.kind === 'clip') for (const line of sc.screen) if (CLIP_EXT.test(line.trim())) names.add(clipName(line) ?? line.trim());
        return [...names];
    };

    /** Checks before anything is uploaded, so a mistake shows now and not after minutes of waiting. */
    const problem = (recording: File | null, keep: string | null) => {
        if (scenes.length === 0) return 'Kịch bản đang rỗng: thêm ít nhất một cảnh trước khi dựng.';
        const bad = lintScript(scenes, title).filter(i => i.level === 'loi');
        if (bad.length) return `Còn ${bad.length} lỗi trong kịch bản (ví dụ cảnh ${bad[0].scene}: ${bad[0].text}). Sửa rồi dựng.`;
        if (pieces > 0 && !recording && !keep) return `Chọn file giọng bạn thu (${pieces} đoạn tiếng Việt) trước.`;
        if (recording && recording.size > 50 * 1024 * 1024) return 'File giọng lớn hơn 50 MB. Xuất lại dạng m4a hoặc mp3.';
        if (music && music.size > 50 * 1024 * 1024) return 'File nhạc lớn hơn 50 MB. Dùng bản mp3 ngắn hơn (nhạc tự lặp lại cho đủ độ dài video).';
        return '';
    };

    /** Start a build. `keep` reuses the voice of an earlier build (path in the bucket) instead of uploading it again. */
    const launch = async (upload: File | null, keep: { path: string; name: string } | null, keepMusic: string | null = null) => {
        setError('');
        try {
            if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission();
        } catch {
            // Ignore.
        }
        const why = problem(upload, keep?.path ?? null);
        if (why) return setError(why);
        const s = db();
        let jobId = '';
        try {
            setBusy('Đang tải lên…');
            const ext = upload ? (upload.name.split('.').pop() || 'm4a').toLowerCase().replace(/[^a-z0-9]/g, '') : keep ? (keep.name.split('.').pop() ?? 'm4a') : '';
            const recording = upload || keep ? `giong.${ext}` : null;
            const { data, error: e } = await s.from('dash_video_jobs').insert({ product, content_id: contentId, title, size, recording }).select('id').single();
            if (e) throw new Error(e.message);
            jobId = (data as { id: string }).id;
            const up = async (path: string, body: Blob, type: string) => {
                const { error: ue } = await s.storage.from(BUCKET).upload(`${jobId}/${path}`, body, { contentType: type, upsert: true });
                if (ue) throw new Error(`Không tải lên được ${path}: ${ue.message}`);
            };
            await up('input.video.json', new Blob([packageText()], { type: 'application/json' }), 'application/json');
            if (upload && recording) await up(recording, upload, upload.type || 'audio/mp4');
            else if (keep && recording) {
                const { error: ce } = await s.storage.from(BUCKET).copy(keep.path, `${jobId}/${recording}`);
                if (ce) throw new Error(`Không chép được file giọng cũ (có thể đã bị xoá): ${ce.message}`);
            }

            // Clips: <job id>/clip-<name>; the build saves them under <name> where the script looks
            for (const n of clipsUsed()) {
                const blob = await getClipBlob(n);
                if (!blob) throw new Error(`Chưa có clip "${n}" trong mục "Clip của tôi" (thêm ở phần Tuỳ chỉnh dựng).`);
                await up(`clip-${n}`, blob, blob.type || 'video/mp4');
            }
            // Music goes next to the voice as nhac.<ext>; the build looks for that name
            if (music) await up(`nhac.${(music.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '')}`, music, music.type || 'audio/mpeg');
            else if (keepMusic) {
                const { error: me } = await s.storage.from(BUCKET).copy(`${keepMusic.split('/')[0]}/${keepMusic.split('/')[1]}`, `${jobId}/${keepMusic.split('/')[1]}`);
                if (me) throw new Error(`Không chép được file nhạc cũ: ${me.message}`);
            }

            setBusy('Đang gọi GitHub…');
            const res = await fetch('/api/video', { method: 'POST', headers: { 'content-type': 'application/json', ...(await authHeader()) }, body: JSON.stringify({ jobId }) });
            if (!res.ok) {
                const body = (await res.json().catch(() => ({}))) as { error?: string };
                throw new Error(body.error || `Lỗi ${res.status}`);
            }
            if (upload) {
                setFile(null);
                if (fileRef.current) fileRef.current.value = '';
            }
            if (music) {
                setMusic(null);
                if (musicRef.current) musicRef.current.value = '';
            }
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setError(msg);
            if (jobId) await s.from('dash_video_jobs').update({ status: 'loi', error: msg, finished_at: new Date().toISOString() }).eq('id', jobId);
        } finally {
            setBusy('');
            void load();
        }
    };
    const start = () => launch(file, null);
    /** "Dựng lại": today's script, the same voice file and frame as the failed build. */
    const retry = async (j: VideoJob) => {
        setSize(j.size);
        const old = await db().storage.from(BUCKET).list(j.id);
        const tune = old.data?.find(f => f.name.startsWith('nhac.'))?.name;
        return launch(null, j.recording ? { path: `${j.id}/${j.recording}`, name: j.recording } : null, tune ? `${j.id}/${tune}` : null);
    };

    const download = async (path: string) => {
        const file = path.split('/').pop()!;
        const { data, error: e } = await db().storage.from(BUCKET).createSignedUrl(path, 600, { download: file });
        if (e || !data) return setError(e?.message ?? 'Không tạo được link tải');
        window.location.assign(data.signedUrl);
    };

    const remove = async (j: VideoJob) => {
        if (!confirm('Xoá lần dựng này và các file của nó?')) return;
        const s = db();
        const tune = (await s.storage.from(BUCKET).list(j.id)).data?.filter(f => f.name.startsWith('nhac.') || f.name.startsWith('clip-')).map(f => `${j.id}/${f.name}`) ?? [];
        const paths = [`${j.id}/input.video.json`, ...(j.recording ? [`${j.id}/${j.recording}`] : []), ...tune, ...Object.values(j.outputs ?? {})].filter(Boolean) as string[];
        await s.storage.from(BUCKET).remove(paths);
        const { error: e } = await s.from('dash_video_jobs').delete().eq('id', j.id);
        if (e) setError(e.message);
        void load();
    };

    const cmd = `.venv/bin/python tools/video/lexvid.py faceless ${name}.video.json${pieces > 0 ? ' giong.m4a' : ''}`;

    return (
        <div className="space-y-3">
            <p className="text-xs text-ink-2">Máy tự vẽ cảnh, chèn chữ, đọc câu tiếng Anh, rồi ra video kèm phụ đề và ảnh bìa. Máy dựng là máy của GitHub, mất khoảng 3–6 phút.</p>
            <ol className="text-xs text-ink-2 list-decimal pl-4 space-y-0.5">
                {pieces > 0 && <li>Teleprompter → Thu tiếng Việt: đọc {pieces} đoạn có số, nghỉ 1 giây giữa các đoạn.</li>}
                <li>{pieces > 0 ? 'Chọn file vừa thu, chọn khung, bấm Dựng video.' : 'Kịch bản chỉ có tiếng Anh nên không cần thu. Chọn khung, bấm Dựng video.'}</li>
                <li>Để trang mở hoặc quay lại sau. Xong sẽ có nút tải mp4, phụ đề và ảnh bìa.</li>
            </ol>
            {configured === false && (
                <p className="text-xs rounded-lg border-2 border-ink bg-peach px-2.5 py-2">
                    Bản đang chạy của trang này chưa thấy <code>GITHUB_DISPATCH_TOKEN</code>. Nếu bạn đã thêm trên Vercel: kiểm tra đúng project của dashboard, có tick môi trường Production, rồi{' '}
                    <b>Redeploy</b> (biến mới chỉ có hiệu lực ở bản deploy sau khi thêm). Cách đặt có trong tab Hướng dẫn.
                </p>
            )}
            {check && <p className="text-xs rounded-lg border-2 border-ink bg-peach px-2.5 py-2">{check}</p>}
            <div className="flex flex-col gap-2">
                {pieces > 0 && (
                    <label className="text-xs font-bold">
                        File giọng (m4a, mp3, wav…)
                        <input
                            ref={fileRef}
                            type="file"
                            accept="audio/*,.m4a"
                            onChange={e => setFile(e.target.files?.[0] ?? null)}
                            className="mt-1 block w-full text-xs file:mr-2 file:rounded-lg file:border-2 file:border-ink file:bg-surface file:px-2.5 file:py-1 file:font-bold"
                        />
                    </label>
                )}
                <label className="text-xs font-bold">
                    Nhạc nền (không bắt buộc)
                    <input
                        ref={musicRef}
                        type="file"
                        accept="audio/*"
                        onChange={e => setMusic(e.target.files?.[0] ?? null)}
                        className="mt-1 block w-full text-xs font-normal file:mr-2 file:rounded-lg file:border-2 file:border-ink file:bg-surface file:px-2.5 file:py-1 file:font-bold"
                    />
                    <span className="block text-muted font-normal">Chỉ dùng nhạc bạn có quyền dùng. Nhạc tự lặp lại cho đủ độ dài và nhỏ đi khi có lời. Chỉ áp dụng cho bản dựng trên GitHub.</span>
                </label>
                <div className="flex gap-2">
                    <select value={size} onChange={e => setSize(e.target.value as VideoJob['size'])} className={`${inputCls} h-9 text-sm`} aria-label="Khung">
                        {SIZES.map(([v, label]) => (
                            <option key={v} value={v}>
                                {label}
                            </option>
                        ))}
                    </select>
                    <Button size="sm" variant="primary" onClick={() => void start()} disabled={!!busy || configured === false}>
                        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />} {busy || 'Dựng video'}
                    </Button>
                </div>
            </div>
            <ErrorLine text={error} />

            {jobs.length > 0 && (
                <ul className="space-y-2">
                    {jobs.map(j => (
                        <JobRow key={j.id} j={j} onDownload={p => void download(p)} onRemove={() => void remove(j)} onRetry={busy ? undefined : () => void retry(j)} />
                    ))}
                </ul>
            )}

            <details className="text-xs">
                <summary className="cursor-pointer font-bold">Hoặc chạy trên máy của bạn</summary>
                <div className="mt-2 space-y-2 text-ink-2">
                    <p>Cần cài công cụ một lần (xem tools/video/README.md). Để file tải về{pieces > 0 ? ' và giong.m4a' : ''} ở thư mục gốc repo cortex rồi chạy:</p>
                    <button
                        onClick={() => {
                            void navigator.clipboard.writeText(cmd);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                        }}
                        className="w-full text-left rounded-lg bg-ink text-white font-mono text-[11px] px-2.5 py-2 break-all"
                        title="Bấm để chép"
                    >
                        {copied ? 'Đã chép lệnh' : cmd}
                    </button>
                    <Button size="sm" onClick={onPackage}>
                        <FileDown className="w-4 h-4" /> Tải gói dựng (.video.json)
                    </Button>
                </div>
            </details>
        </div>
    );
}

function JobRow({ j, onDownload, onRemove, onRetry }: { j: VideoJob; onDownload: (path: string) => void; onRemove: () => void; onRetry?: () => void }) {
    const s = STATUS[j.status];
    const busy = j.status === 'cho' || j.status === 'dang_dung';
    const files: [keyof VideoJob['outputs'], string][] = [
        ['mp4', 'Video'],
        ['cover', 'Ảnh bìa'],
        ['srt', 'Phụ đề'],
    ];
    return (
        <li className="rounded-lg border-2 border-ink bg-surface p-2.5 text-xs space-y-1.5">
            <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 px-2 rounded-full border-2 border-ink font-bold ${s.cls}`}>
                    {busy && <Loader2 className="w-3 h-3 animate-spin" />}
                    {s.label}
                </span>
                <span className="text-muted">
                    {shortDate(j.created_at.slice(0, 10))} {clock(j.created_at)} · {j.size}
                    {j.seconds ? ` · ${Math.round(j.seconds)} giây` : ''}
                    {took(j) ? ` · dựng mất ${took(j)}` : ''}
                </span>
                <span className="ml-auto flex items-center gap-1">
                    {j.run_url && (
                        <a href={j.run_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2" title="Xem log trên GitHub">
                            log <ExternalLink className="w-3 h-3" />
                        </a>
                    )}
                    {j.status === 'loi' && onRetry && (
                        <button
                            onClick={onRetry}
                            className="inline-flex items-center gap-1 h-6 px-2 rounded-lg border-2 border-ink bg-surface font-bold"
                            title="Dựng lại bằng kịch bản hiện tại và file giọng cũ"
                        >
                            <RotateCw className="w-3 h-3" /> Dựng lại
                        </button>
                    )}
                    {!busy && (
                        <button onClick={onRemove} className="p-1 rounded hover:bg-surface-2" aria-label="Xoá lần dựng">
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </span>
            </div>
            {j.status === 'xong' && (
                <div className="flex flex-wrap gap-1.5">
                    {files.map(([k, label]) =>
                        j.outputs?.[k] ? (
                            <button key={k} onClick={() => onDownload(j.outputs[k]!)} className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border-2 border-ink bg-lime font-bold">
                                <Download className="w-3.5 h-3.5" /> {label}
                            </button>
                        ) : null,
                    )}
                </div>
            )}
            {j.status === 'loi' && j.error && <p className="text-danger whitespace-pre-wrap break-words">{j.error}</p>}
            {j.warnings?.length > 0 && (
                <ul className="text-muted list-disc pl-4">
                    {j.warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                    ))}
                </ul>
            )}
        </li>
    );
}
