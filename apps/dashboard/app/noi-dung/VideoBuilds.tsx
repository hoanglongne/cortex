'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileDown, Loader2, Play, Trash2 } from 'lucide-react';
import { getSupabase } from '../lib/supabase';
import { shortDate } from '../lib/week';
import { Button, ErrorLine, inputCls } from '../components/ui';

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
    packageText,
    onPackage,
}: {
    contentId: string;
    product: string;
    title: string;
    name: string;
    pieces: number;
    packageText: () => string;
    onPackage: () => void;
}) {
    const [jobs, setJobs] = useState<VideoJob[]>([]);
    const [file, setFile] = useState<File | null>(null);
    const [size, setSize] = useState<VideoJob['size']>('9:16');
    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');
    const [configured, setConfigured] = useState<boolean | null>(null);
    const [check, setCheck] = useState('');
    const [copied, setCopied] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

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
                    setCheck(res.status === 403 ? 'Không kiểm tra được cấu hình: trang này chưa nhận ra bạn là admin (thử đăng nhập lại).' : res.status === 404 ? 'Không kiểm tra được cấu hình: bản đang chạy chưa có /api/video (chờ Vercel deploy xong bản mới).' : `Không kiểm tra được cấu hình (lỗi ${res.status}).`);
                }
            } catch {
                setConfigured(null);
                setCheck('Không kiểm tra được cấu hình: không gọi được server.');
            }
        })();
    }, [load]);

    // Ask again every few seconds while a build is waiting or running
    const active = jobs.some(j => j.status === 'cho' || j.status === 'dang_dung');
    useEffect(() => {
        if (!active) return;
        const t = setInterval(() => void load(), POLL_MS);
        return () => clearInterval(t);
    }, [active, load]);

    const start = async () => {
        setError('');
        if (pieces > 0 && !file) {
            setError(`Chọn file giọng bạn thu (${pieces} đoạn tiếng Việt) trước.`);
            return;
        }
        if (file && file.size > 50 * 1024 * 1024) {
            setError('File giọng lớn hơn 50 MB. Xuất lại dạng m4a hoặc mp3.');
            return;
        }
        const s = db();
        let jobId = '';
        try {
            setBusy('Đang tải lên…');
            const ext = file ? (file.name.split('.').pop() || 'm4a').toLowerCase().replace(/[^a-z0-9]/g, '') : '';
            const recording = file ? `giong.${ext}` : null;
            const { data, error: e } = await s.from('dash_video_jobs').insert({ product, content_id: contentId, title, size, recording }).select('id').single();
            if (e) throw new Error(e.message);
            jobId = (data as { id: string }).id;
            const up = async (path: string, body: Blob, type: string) => {
                const { error: ue } = await s.storage.from(BUCKET).upload(`${jobId}/${path}`, body, { contentType: type, upsert: true });
                if (ue) throw new Error(`Không tải lên được ${path}: ${ue.message}`);
            };
            await up('input.video.json', new Blob([packageText()], { type: 'application/json' }), 'application/json');
            if (file && recording) await up(recording, file, file.type || 'audio/mp4');

            setBusy('Đang gọi GitHub…');
            const res = await fetch('/api/video', { method: 'POST', headers: { 'content-type': 'application/json', ...(await authHeader()) }, body: JSON.stringify({ jobId }) });
            if (!res.ok) {
                const body = (await res.json().catch(() => ({}))) as { error?: string };
                throw new Error(body.error || `Lỗi ${res.status}`);
            }
            setFile(null);
            if (fileRef.current) fileRef.current.value = '';
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            setError(msg);
            if (jobId) await s.from('dash_video_jobs').update({ status: 'loi', error: msg, finished_at: new Date().toISOString() }).eq('id', jobId);
        } finally {
            setBusy('');
            void load();
        }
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
        const paths = [`${j.id}/input.video.json`, ...(j.recording ? [`${j.id}/${j.recording}`] : []), ...Object.values(j.outputs ?? {})].filter(Boolean) as string[];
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
                    Bản đang chạy của trang này chưa thấy <code>GITHUB_DISPATCH_TOKEN</code>. Nếu bạn đã thêm trên Vercel: kiểm tra đúng project của dashboard, có tick môi trường Production, rồi <b>Redeploy</b> (biến mới chỉ có hiệu lực ở bản deploy sau khi thêm). Cách đặt có trong tab Hướng dẫn.
                </p>
            )}
            {check && <p className="text-xs rounded-lg border-2 border-ink bg-peach px-2.5 py-2">{check}</p>}
            <div className="flex flex-col gap-2">
                {pieces > 0 && (
                    <label className="text-xs font-bold">
                        File giọng (m4a, mp3, wav…)
                        <input ref={fileRef} type="file" accept="audio/*,.m4a" onChange={e => setFile(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-xs file:mr-2 file:rounded-lg file:border-2 file:border-ink file:bg-surface file:px-2.5 file:py-1 file:font-bold" />
                    </label>
                )}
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
                        <JobRow key={j.id} j={j} onDownload={p => void download(p)} onRemove={() => void remove(j)} />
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

function JobRow({ j, onDownload, onRemove }: { j: VideoJob; onDownload: (path: string) => void; onRemove: () => void }) {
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
                </span>
                <span className="ml-auto flex items-center gap-1">
                    {j.run_url && (
                        <a href={j.run_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2" title="Xem log trên GitHub">
                            log <ExternalLink className="w-3 h-3" />
                        </a>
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
