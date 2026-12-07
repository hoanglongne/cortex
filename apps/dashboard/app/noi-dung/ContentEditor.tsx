'use client';

import { useMemo, useState } from 'react';
import { Captions, Check, Copy, CopyPlus, ExternalLink, MonitorPlay, Plus, Trash2 } from 'lucide-react';
import { getImages } from '../lib/images';
import { deleteRow, insertRow, insertRowId, updateRow } from '../lib/data';
import { DURATION_HINT, SCRIPT_TEMPLATE, SRC, isVideo, newChecklist, progress } from '../lib/content';
import { CONTENT_STATUS, FORMAT, PLATFORM } from '../lib/labels';
import { addScene, lintScript, SCENE_TEMPLATES } from '../lib/script-lint';
import { parseScript, recordPieces, type Scene, SCENE_KINDS, scriptLength, slug, toSrt, videoPackage } from '../lib/script';
import { Teleprompter } from './Teleprompter';
import { BrowserBuild } from './BrowserBuild';
import { AiAssist } from './AiAssist';
import { Preview } from './Preview';
import { BuildOptionsPanel, ClipLibrary, ImageLibrary, PresetBar, StyleBar, useBuildOptions } from './BuildOptions';
import type { Revision } from '../lib/ai-brief';
import { pushVersion, versionSummary } from '../lib/script-versions';
import type { VideoOptions } from '../lib/video-options';
import { MachineBuild } from './VideoBuilds';
import { todayISO } from '../lib/today';
import { shortDate } from '../lib/week';
import type { Channel, Content, ContentFormat, ContentStatus, Platform, Post } from '../lib/types';
import { Badge, Button, ErrorLine, Field, inputCls } from '../components/ui';

const STEPS: ContentStatus[] = ['y_tuong', 'dang_lam', 'cho_duyet', 'san_sang', 'da_dang', 'luu_tru'];

type Form = Pick<Content, 'title' | 'format' | 'status' | 'pillar' | 'hook' | 'body' | 'script' | 'cta' | 'assets' | 'due' | 'notes'> & { duration: string; brief: string; revisions: Revision[] };

const toForm = (c: Content): Form => ({
    title: c.title,
    format: c.format,
    status: c.status,
    pillar: c.pillar,
    hook: c.hook,
    body: c.body,
    script: c.script,
    cta: c.cta,
    assets: c.assets,
    due: c.due,
    notes: c.notes,
    duration: c.duration_sec ? String(c.duration_sec) : '',
    brief: c.brief ?? '',
    revisions: c.revisions ?? [],
});

const BODY_LABEL: Record<ContentFormat, string> = {
    bai_viet: 'Nội dung bài',
    anh: 'Caption',
    video_ngan: 'Caption',
    video_dai: 'Mô tả video (gồm mốc thời gian)',
};

const textarea = `${inputCls} h-auto py-2 leading-relaxed`;

export function ContentEditor({
    content,
    all,
    posts,
    channels,
    pillars,
    onChanged,
    onOpen,
    onClose,
}: {
    content: Content;
    all: Content[];
    posts: Post[];
    channels: Channel[];
    pillars: string[];
    onChanged: () => void;
    onOpen: (id: string) => void;
    onClose: () => void;
}) {
    const [f, setF] = useState<Form>(() => toForm(content));
    const [saved, setSaved] = useState('');
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const [prompter, setPrompter] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [options, setOptions] = useBuildOptions();
    const [remake, setRemake] = useState<ContentFormat>(content.format === 'bai_viet' ? 'video_ngan' : 'bai_viet');

    const video = isVideo(f.format);
    const scenes = useMemo(() => (video ? parseScript(f.script) : []), [video, f.script]);
    const issues = video ? lintScript(scenes, f.title) : [];

    const download = (text: string, type: string, ext: string) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([text], { type }));
        a.download = `${slug(f.title)}.${ext}`;
        a.click();
        URL.revokeObjectURL(a.href);
    };
    const downloadSrt = () => download(toSrt(scenes), 'application/x-subrip;charset=utf-8', 'srt');
    const packageText = (o?: VideoOptions) => JSON.stringify(videoPackage({ title: f.title, pillar: f.pillar || null, hook: f.hook || null }, scenes, o, getImages()), null, 2);
    const downloadPackage = (o?: VideoOptions) => download(packageText(o), 'application/json', 'video.json');
    const pieces = recordPieces(scenes).length;
    const mine = posts.filter(p => p.content_id === content.id).sort((a, b) => a.posted_at.localeCompare(b.posted_at));
    const parent = content.parent_id ? all.find(c => c.id === content.parent_id) : undefined;
    const children = all.filter(c => c.parent_id === content.id);
    const p = progress(content);

    const run = async (fn: () => Promise<void>, ok?: string) => {
        setError('');
        try {
            await fn();
            if (ok) setSaved(ok);
            onChanged();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setSaved('');
        setF(x => ({ ...x, [k]: e.target.value }));
    };

    const save = () =>
        run(async () => {
            if (!f.title.trim()) throw new Error('Cần tiêu đề');
            const blank = (s: string | null) => (s && s.trim() ? s.trim() : null);
            const patch: Record<string, unknown> = {
                title: f.title.trim(),
                format: f.format,
                status: f.status,
                pillar: blank(f.pillar),
                hook: blank(f.hook),
                body: blank(f.body),
                script: blank(f.script),
                cta: blank(f.cta),
                assets: blank(f.assets),
                due: f.due || null,
                notes: blank(f.notes),
                duration_sec: f.duration.trim() ? Math.max(1, Math.round(Number(f.duration) || 0)) || null : null,
            };
            // Only sent when changed: saving works even before migration 0008 (brief, revisions) is run
            if (f.brief !== (content.brief ?? '')) patch.brief = blank(f.brief);
            if (JSON.stringify(f.revisions) !== JSON.stringify(content.revisions ?? [])) patch.revisions = f.revisions;
            // The script about to be replaced is kept (last 5); only sent when it changes, so saving works before migration 0009
            const versions = pushVersion(content.versions ?? [], content.script, patch.script as string | null, new Date().toISOString());
            if (versions !== (content.versions ?? [])) patch.versions = versions;
            // Changing format swaps in that format's steps, keeping the ones already ticked by name
            if (f.format !== content.format) {
                const ticked = new Set(content.checklist.filter(i => i.done).map(i => i.label));
                patch.checklist = newChecklist(f.format).map(i => ({
                    ...i,
                    done: ticked.has(i.label),
                }));
            }
            await updateRow('dash_content', content.id, patch);
        }, 'Đã lưu.');

    const toggleStep = (i: number) =>
        run(() =>
            updateRow('dash_content', content.id, {
                checklist: content.checklist.map((s, j) => (j === i ? { ...s, done: !s.done } : s)),
            }),
        );

    const copyText = async () => {
        const text = [f.hook && f.body?.startsWith(f.hook) ? '' : f.hook, f.body, f.cta].filter(Boolean).join('\n\n');
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const makeRemake = () =>
        run(async () => {
            const id = await insertRowId('dash_content', {
                product: content.product,
                title: `${content.title} (${FORMAT[remake].toLowerCase()})`,
                format: remake,
                status: 'y_tuong',
                pillar: content.pillar,
                hook: content.hook,
                card_refs: content.card_refs,
                checklist: newChecklist(remake),
                parent_id: content.id,
                notes: `Làm lại từ "${content.title}".`,
            });
            onOpen(id);
        });

    const remove = () =>
        run(async () => {
            if (!confirm(`Xoá "${content.title}"? Các lần đăng đã ghi vẫn giữ trong Số liệu.`)) return;
            await deleteRow('dash_content', content.id);
            onClose();
        });

    return (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 space-y-5 lg:space-y-0">
            <div className="space-y-5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="info">{FORMAT[content.format]}</Badge>
                    <Badge>{CONTENT_STATUS[content.status]}</Badge>
                    {p.total > 0 && (
                        <span className="text-sm font-bold">
                            {p.done}/{p.total} bước
                        </span>
                    )}
                </div>

                {/* Move through the steps: saves straight away, no need to press Lưu */}
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Chuyển trạng thái">
                    {STEPS.map(k => (
                        <button
                            key={k}
                            type="button"
                            aria-pressed={content.status === k}
                            onClick={() => {
                                if (content.status === k) return;
                                setF(x => ({ ...x, status: k }));
                                void run(() => updateRow('dash_content', content.id, { status: k }), `Đã chuyển sang ${CONTENT_STATUS[k]}.`);
                            }}
                            className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${content.status === k ? 'bg-ink text-white' : 'bg-surface hover:bg-lime'}`}
                        >
                            {CONTENT_STATUS[k]}
                        </button>
                    ))}
                    {STEPS.indexOf(content.status) >= 0 && STEPS.indexOf(content.status) < STEPS.length - 1 && (
                        <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                                const next = STEPS[STEPS.indexOf(content.status) + 1];
                                setF(x => ({ ...x, status: next }));
                                void run(() => updateRow('dash_content', content.id, { status: next }), `Đã chuyển sang ${CONTENT_STATUS[next]}.`);
                            }}
                        >
                            Chuyển sang {CONTENT_STATUS[STEPS[STEPS.indexOf(content.status) + 1]]} →
                        </Button>
                    )}
                </div>

                {/* Main fields */}
                <section className="space-y-3">
                    <Field label="Tiêu đề (để bạn nhận ra, không đăng)">
                        <input value={f.title} onChange={set('title')} className={inputCls} maxLength={200} />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Định dạng">
                            <select value={f.format} onChange={set('format')} className={inputCls}>
                                {(Object.keys(FORMAT) as ContentFormat[]).map(k => (
                                    <option key={k} value={k}>
                                        {FORMAT[k]}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Trạng thái">
                            <select value={f.status} onChange={set('status')} className={inputCls}>
                                {(Object.keys(CONTENT_STATUS) as ContentStatus[]).map(k => (
                                    <option key={k} value={k}>
                                        {CONTENT_STATUS[k]}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Chủ đề">
                            <input value={f.pillar ?? ''} onChange={set('pillar')} className={inputCls} list="pillars" placeholder="Công việc, Du lịch…" />
                            <datalist id="pillars">
                                {pillars.map(x => (
                                    <option key={x} value={x} />
                                ))}
                            </datalist>
                        </Field>
                        <Field label="Hạn làm xong">
                            <input type="date" value={f.due ?? ''} onChange={set('due')} className={inputCls} />
                        </Field>
                    </div>
                    <Field label={video ? 'Câu mở (3 giây đầu)' : 'Câu mở (dòng đầu)'} hint="Câu quyết định người ta có đọc tiếp hay lướt qua.">
                        <input value={f.hook ?? ''} onChange={set('hook')} className={inputCls} />
                    </Field>

                    {video && (
                        <>
                            <Field
                                label="Kịch bản"
                                hint="Mỗi đoạn: [0-3s] rồi các dòng NÓI: / CHỮ: / CẢNH:. Câu tiếng Anh để trong {ngoặc nhọn}. Thêm KIỂU: tin nhắn / thư / hội thoại / sai đúng / danh sách / so sánh / các bước / hỏi đáp / số / trích dẫn / mở đầu / kết để máy vẽ cảnh (nút Chèn cảnh bên dưới có mẫu sẵn); mỗi dòng CHỮ là một ý, ✗/✓ ở đầu là câu sai/đúng, Tên: … là người nói."
                            >
                                <textarea value={f.script ?? ''} onChange={set('script')} rows={10} className={`${textarea} font-mono text-[13px]`} />
                            </Field>
                            {(content.versions ?? []).length > 0 && (
                                <details className="rounded-2xl border-2 border-ink bg-surface p-3">
                                    <summary className="cursor-pointer font-extrabold text-sm">Phiên bản cũ ({(content.versions ?? []).length})</summary>
                                    <div className="mt-2 space-y-1.5">
                                        <p className="text-xs text-ink/70">
                                            Mỗi lần lưu mà kịch bản đổi, bản trước được giữ lại (tối đa 5). Khôi phục chỉ điền vào ô Kịch bản; bấm Lưu thì bản hiện tại cũng được giữ.
                                        </p>
                                        {(content.versions ?? []).map(v => (
                                            <div key={v.at} className="flex items-center justify-between gap-2 text-xs">
                                                <span>
                                                    {new Date(v.at).toLocaleString('vi-VN')} · {versionSummary(v)}
                                                </span>
                                                <Button
                                                    size="sm"
                                                    onClick={() => {
                                                        setSaved('');
                                                        setF(x => ({ ...x, script: v.script }));
                                                    }}
                                                >
                                                    Khôi phục
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </details>
                            )}
                            <details className="rounded-2xl border-2 border-ink bg-surface p-3" open={!f.script?.trim()}>
                                <summary className="cursor-pointer font-extrabold text-sm">
                                    Nhờ AI viết kịch bản{f.revisions.some(r => !r.done) ? ` · ${f.revisions.filter(r => !r.done).length} yêu cầu chỉnh sửa` : ''}
                                </summary>
                                <div className="mt-2">
                                    <AiAssist
                                        title={f.title}
                                        hook={f.hook ?? ''}
                                        script={f.script ?? ''}
                                        brief={f.brief}
                                        revisions={f.revisions}
                                        issues={issues}
                                        onBrief={v => {
                                            setSaved('');
                                            setF(x => ({ ...x, brief: v }));
                                        }}
                                        onRevisions={v => {
                                            setSaved('');
                                            setF(x => ({ ...x, revisions: v }));
                                        }}
                                        onUseScript={v => {
                                            setSaved('');
                                            setF(x => ({ ...x, script: v }));
                                        }}
                                    />
                                </div>
                            </details>
                            {issues.length > 0 && (
                                <ul className="rounded-xl border-2 border-ink bg-peach px-3 py-2 text-xs space-y-1" aria-label="Lỗi trong kịch bản">
                                    {issues.map((x, i) => (
                                        <li key={i}>
                                            <b>{x.level === 'loi' ? 'Lỗi' : 'Lưu ý'}</b> · cảnh {x.scene} ({x.at}s): {x.text}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                <span className="font-bold">Chèn cảnh:</span>
                                {Object.keys(SCENE_TEMPLATES).map(k => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => {
                                            setSaved('');
                                            setF(x => ({ ...x, script: addScene(x.script ?? '', parseScript(x.script), k) }));
                                        }}
                                        className="rounded-full border-2 border-ink bg-surface hover:bg-lime px-2.5 py-0.5 font-bold"
                                    >
                                        {SCENE_KINDS[k]?.label ?? k}
                                    </button>
                                ))}
                            </div>
                            {!f.script?.trim() && SCRIPT_TEMPLATE[f.format] && (
                                <Button size="sm" onClick={() => setF(x => ({ ...x, script: SCRIPT_TEMPLATE[f.format]! }))}>
                                    Dùng khung kịch bản mẫu
                                </Button>
                            )}
                            {scenes.length > 0 && (
                                <details className="rounded-2xl border-2 border-ink bg-surface p-3" onToggle={e => setPreviewOpen(e.currentTarget.open)}>
                                    <summary className="cursor-pointer font-extrabold text-sm">Xem trước video</summary>
                                    <div className="mt-2">{previewOpen && <Preview title={f.title} hook={f.hook || null} scenes={scenes} options={options} onApply={setOptions} />}</div>
                                </details>
                            )}
                            {scenes.length > 0 && (
                                <div className="rounded-2xl border-2 border-ink bg-surface p-3 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button size="sm" variant="primary" onClick={() => setPrompter(true)}>
                                            <MonitorPlay className="w-4 h-4" /> Teleprompter
                                        </Button>
                                        <span className="text-xs text-muted">
                                            {scenes.length} cảnh · ~{scriptLength(scenes)} giây · {pieces} đoạn tiếng Việt để thu
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto -mx-3 px-3">
                                        <table className="w-full text-xs min-w-[560px]">
                                            <thead className="text-muted text-left">
                                                <tr>
                                                    <th className="py-1 pr-2 font-normal">Giây</th>
                                                    <th className="py-1 pr-2 font-normal">Kiểu</th>
                                                    <th className="py-1 pr-2 font-normal">Nói</th>
                                                    <th className="py-1 pr-2 font-normal">Chữ trên hình</th>
                                                    <th className="py-1 font-normal">Cảnh</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {scenes.map((sc, i) => (
                                                    <tr key={i} className="border-t border-line-soft align-top">
                                                        <td className="py-1.5 pr-2 tabular-nums whitespace-nowrap">
                                                            {Math.round(sc.start)}–{Math.round(sc.end)}
                                                        </td>
                                                        <td className="py-1.5 pr-2 whitespace-nowrap">
                                                            {SCENE_KINDS[sc.kind] ? SCENE_KINDS[sc.kind].label : <span className="text-danger font-bold">Không rõ: {sc.kind}</span>}
                                                        </td>
                                                        <td className="py-1.5 pr-2">{sc.say}</td>
                                                        <td className="py-1.5 pr-2 font-bold">
                                                            {sc.screen.map((l, j) => (
                                                                <div key={j}>{l}</div>
                                                            ))}
                                                        </td>
                                                        <td className="py-1.5 text-muted">{sc.shot}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <Exports
                                        name={slug(f.title)}
                                        pieces={pieces}
                                        onSrt={downloadSrt}
                                        onPackage={downloadPackage}
                                        options={options}
                                        setOptions={setOptions}
                                        presetId={content.preset_id ?? null}
                                        onLink={id => updateRow('dash_content', content.id, { preset_id: id })}
                                        build={{ contentId: content.id, product: content.product, title: f.title, hook: f.hook || null, scenes, packageText }}
                                    />
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Độ dài (giây)" hint={DURATION_HINT[f.format] ? `Gợi ý ${DURATION_HINT[f.format]}, chưa có số của mình` : undefined}>
                                    <input inputMode="numeric" value={f.duration} onChange={set('duration')} className={inputCls} />
                                </Field>
                            </div>
                        </>
                    )}

                    <Field label={BODY_LABEL[f.format]}>
                        <textarea value={f.body ?? ''} onChange={set('body')} rows={video ? 4 : 9} className={textarea} />
                    </Field>
                    <Field label="Kêu gọi (tuỳ chọn)" hint="Giọng đã chốt: không link trong bài Facebook group; ai hỏi mới đưa link.">
                        <input value={f.cta ?? ''} onChange={set('cta')} className={inputCls} />
                    </Field>
                    <Field label={video ? 'File, link (footage, bản dựng, ảnh bìa…)' : 'File, link (ảnh, Canva…)'} hint="Mỗi dòng một link. Dashboard không lưu file, chỉ giữ link.">
                        <textarea value={f.assets ?? ''} onChange={set('assets')} rows={3} className={textarea} />
                    </Field>
                    <Field label="Ghi chú">
                        <textarea value={f.notes ?? ''} onChange={set('notes')} rows={2} className={textarea} />
                    </Field>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="primary" onClick={() => void save()}>
                            Lưu
                        </Button>
                        <Button onClick={() => void copyText()}>
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Đã chép' : 'Chép nội dung để đăng'}
                        </Button>
                        <span className="text-sm font-bold">{saved}</span>
                    </div>
                    <ErrorLine text={error} />
                </section>
            </div>

            <aside className="space-y-5 lg:border-l-2 lg:border-ink lg:pl-8">
                {/* Steps */}
                {content.checklist.length > 0 && (
                    <section className="rounded-2xl border-2 border-ink bg-surface p-4">
                        <h3 className="font-extrabold mb-1">Các bước</h3>
                        <ul>
                            {content.checklist.map((s, i) => (
                                <li key={s.label}>
                                    <label className="flex items-center gap-2 py-1.5 cursor-pointer text-[15px]">
                                        <input type="checkbox" checked={s.done} onChange={() => void toggleStep(i)} className="w-[18px] h-[18px]" />
                                        <span className={s.done ? 'line-through text-muted' : ''}>{s.label}</span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {/* Publications */}
                <section className="border-t-2 border-ink pt-4">
                    <h3 className="font-extrabold">Đăng ở đâu, khi nào</h3>
                    <p className="text-sm text-muted">Bạn tự đăng; ở đây chỉ ghi lại. Đăng xong 24–48 giờ thì ghi số.</p>
                    <div className="mt-3 space-y-3">
                        {mine.length === 0 && <p className="text-sm text-muted">Chưa lên lịch ở đâu.</p>}
                        {mine.map(pub => (
                            <Publication key={pub.id} post={pub} channels={channels} video={video} run={run} />
                        ))}
                    </div>
                    <AddPublication content={content} channels={channels} run={run} />
                </section>

                {/* Remakes */}
                <section className="border-t-2 border-ink pt-4">
                    <h3 className="font-extrabold">Làm lại sang định dạng khác</h3>
                    <p className="text-sm text-muted">Một ý dùng nhiều nơi: bài viết → video ngắn → gộp vài video ngắn thành video dài.</p>
                    {parent && (
                        <p className="mt-2 text-sm">
                            Làm lại từ:{' '}
                            <button className="font-bold underline decoration-lime decoration-2 underline-offset-4" onClick={() => onOpen(parent.id)}>
                                {parent.title}
                            </button>
                        </p>
                    )}
                    {children.length > 0 && (
                        <ul className="mt-2 text-sm space-y-1">
                            {children.map(c => (
                                <li key={c.id}>
                                    <button className="font-bold underline decoration-lime decoration-2 underline-offset-4" onClick={() => onOpen(c.id)}>
                                        {c.title}
                                    </button>{' '}
                                    <span className="text-muted">
                                        · {FORMAT[c.format]} · {CONTENT_STATUS[c.status]}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="mt-3 flex flex-col sm:flex-row gap-2">
                        <select value={remake} onChange={e => setRemake(e.target.value as ContentFormat)} className={inputCls}>
                            {(Object.keys(FORMAT) as ContentFormat[]).map(k => (
                                <option key={k} value={k}>
                                    {FORMAT[k]}
                                </option>
                            ))}
                        </select>
                        <Button onClick={() => void makeRemake()}>
                            <CopyPlus className="w-4 h-4" /> Tạo bản mới
                        </Button>
                    </div>
                </section>

                {prompter && <Teleprompter title={f.title} scenes={scenes} onClose={() => setPrompter(false)} />}

                <section className="border-t-2 border-ink pt-4">
                    <Button variant="danger" onClick={() => void remove()}>
                        <Trash2 className="w-4 h-4" /> Xoá nội dung này
                    </Button>
                </section>
            </aside>
        </div>
    );
}

/** The two files, each with what it is for and the next step, so nobody has to open them. */
function Exports({
    name,
    pieces,
    onSrt,
    onPackage,
    options,
    setOptions,
    presetId,
    onLink,
    build,
}: {
    name: string;
    pieces: number;
    onSrt: () => void;
    onPackage: (o: VideoOptions) => void;
    options: VideoOptions;
    setOptions: (patch: Partial<VideoOptions>) => void;
    presetId: string | null;
    onLink: (id: string | null) => Promise<void>;
    build: { contentId: string; product: string; title: string; hook: string | null; scenes: Scene[]; packageText: (o: VideoOptions) => string };
}) {
    return (
        <div className="border-t border-line-soft pt-3">
            <h4 className="font-extrabold text-sm">Làm video: chọn cách bạn dựng</h4>
            <p className="text-xs text-muted">Không cần mở các file tải về ra đọc. Sửa kịch bản thì bấm Lưu trước khi tải hoặc dựng.</p>
            <StyleBar options={options} onChange={setOptions} />
            <details className="mt-2 rounded-xl border-2 border-ink bg-bg p-3 text-sm">
                <summary className="cursor-pointer font-extrabold">Tuỳ chỉnh dựng: mẫu, nhịp, phụ đề, màu, tiếng động</summary>
                <div className="mt-2 space-y-3">
                    <PresetBar product={build.product} presetId={presetId} options={options} onApply={setOptions} onLink={onLink} />
                    <BuildOptionsPanel options={options} onChange={setOptions} />
                    <ImageLibrary />
                    <ClipLibrary />
                </div>
            </details>
            <div className="mt-2 grid md:grid-cols-2 gap-3">
                <div className="rounded-xl border-2 border-ink bg-bg p-3 text-sm space-y-2">
                    <div className="font-extrabold">Tự dựng trong CapCut</div>
                    <p className="text-xs text-ink-2">
                        File <b>phụ đề</b> (.srt): chữ chạy dưới video, lấy từ các dòng NÓI, khớp theo mốc giây trong kịch bản.
                    </p>
                    <ol className="text-xs text-ink-2 list-decimal pl-4 space-y-0.5">
                        <li>Quay và ráp video như thường.</li>
                        <li>CapCut → Văn bản → Nhập phụ đề → chọn file này.</li>
                        <li>Chữ lệch tiếng thì kéo lại trong CapCut, hoặc sửa mốc giây ở đây rồi tải lại.</li>
                    </ol>
                    <Button size="sm" onClick={onSrt}>
                        <Captions className="w-4 h-4" /> Tải phụ đề (.srt)
                    </Button>
                </div>
                <div className="rounded-xl border-2 border-ink bg-bg p-3 text-sm space-y-2">
                    <div className="font-extrabold">Để máy dựng</div>
                    <MachineBuild {...build} packageText={() => build.packageText(options)} name={name} pieces={pieces} onPackage={() => onPackage(options)} />
                    <details className="text-xs border-t border-line-soft pt-2">
                        <summary className="cursor-pointer font-bold">Hoặc dựng ngay trên máy này (thử nghiệm)</summary>
                        <div className="mt-2">
                            <BrowserBuild title={build.title} hook={build.hook} scenes={build.scenes} pieces={pieces} options={options} />
                        </div>
                    </details>
                </div>
            </div>
        </div>
    );
}

type NumKey = 'views' | 'comments' | 'clicks' | 'signups' | 'shares' | 'saves' | 'watch_pct';

export function Publication({ post, channels, video, run }: { post: Post; channels: Channel[]; video: boolean; run: (fn: () => Promise<void>) => Promise<void> }) {
    const ch = channels.find(c => c.id === post.channel_id);
    const nums: { k: NumKey; label: string }[] = [
        { k: 'views', label: 'Xem' },
        { k: 'comments', label: 'Comment' },
        { k: 'clicks', label: 'Bấm link' },
        { k: 'signups', label: 'Vào dùng thử' },
        ...(video
            ? ([
                  { k: 'shares', label: 'Chia sẻ' },
                  { k: 'saves', label: 'Lưu' },
                  { k: 'watch_pct', label: '% xem TB' },
              ] as { k: NumKey; label: string }[])
            : []),
    ];
    const setNum = (k: NumKey, raw: string) => {
        const v = raw.trim() === '' ? null : Math.max(0, k === 'watch_pct' ? Math.min(100, Number(raw) || 0) : Math.round(Number(raw) || 0));
        if (v === post[k]) return;
        void run(() => updateRow('dash_posts', post.id, { [k]: v }));
    };
    const scheduled = post.status === 'len_lich';
    return (
        <div className={`rounded-2xl border-2 border-ink p-3 ${scheduled ? 'bg-surface border-dashed' : 'bg-surface-2'}`}>
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{ch ? ch.name : PLATFORM[post.platform]}</span>
                <span className="text-sm text-muted">
                    {PLATFORM[post.platform]} · {shortDate(post.posted_at)}
                </span>
                <Badge tone={scheduled ? 'warn' : 'ok'}>{scheduled ? 'Lên lịch' : 'Đã đăng'}</Badge>
                <span className="ml-auto flex items-center gap-2">
                    {post.url && (
                        <a href={post.url} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-ink" aria-label="Mở bài">
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    )}
                    <button
                        onClick={() => {
                            if (confirm('Xoá lần đăng này?')) void run(() => deleteRow('dash_posts', post.id));
                        }}
                        className="text-subtle hover:text-danger"
                        aria-label="Xoá lần đăng"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </span>
            </div>
            {ch && ch.allows_link === false && <p className="mt-1 text-xs font-bold">Nhóm này cấm link.</p>}
            <p className="mt-1 text-xs text-muted">Link app cho nơi này: lexica.cortexlearn.app/?src={SRC[post.platform]}</p>
            {scheduled ? (
                <div className="mt-2 flex flex-wrap gap-2 items-end">
                    <Button
                        size="sm"
                        variant="primary"
                        onClick={() =>
                            void run(() =>
                                updateRow('dash_posts', post.id, {
                                    status: 'da_dang',
                                    posted_at: todayISO(),
                                }),
                            )
                        }
                    >
                        Đã đăng hôm nay
                    </Button>
                    <input
                        type="date"
                        defaultValue={post.posted_at}
                        onBlur={e => e.target.value && e.target.value !== post.posted_at && void run(() => updateRow('dash_posts', post.id, { posted_at: e.target.value }))}
                        className={`${inputCls} h-9 w-auto`}
                        aria-label="Đổi ngày"
                    />
                </div>
            ) : (
                <>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                        {nums.map(n => (
                            <Field key={n.k} label={n.label}>
                                <input inputMode="decimal" defaultValue={post[n.k] ?? ''} onBlur={e => setNum(n.k, e.target.value)} className={`${inputCls} h-9 tabular-nums`} />
                            </Field>
                        ))}
                    </div>
                    <div className="mt-2">
                        <input
                            defaultValue={post.url ?? ''}
                            placeholder="Link bài đã đăng (https://…)"
                            onBlur={e => {
                                const v = e.target.value.trim();
                                if (v === (post.url ?? '')) return;
                                if (v && !/^https?:\/\//i.test(v)) return;
                                void run(() => updateRow('dash_posts', post.id, { url: v || null }));
                            }}
                            className={`${inputCls} h-9`}
                        />
                    </div>
                </>
            )}
        </div>
    );
}

function AddPublication({ content, channels, run }: { content: Content; channels: Channel[]; run: (fn: () => Promise<void>) => Promise<void> }) {
    const usable = channels.filter(c => c.status !== 'dung');
    const [channel, setChannel] = useState(usable[0]?.id ?? '');
    const [platform, setPlatform] = useState<Platform>('facebook');
    const [date, setDate] = useState(todayISO);
    const [done, setDone] = useState(false);
    const ch = usable.find(c => c.id === channel);
    return (
        <form
            className="mt-3 rounded-2xl border-2 border-ink bg-bg p-3 space-y-2"
            onSubmit={e => {
                e.preventDefault();
                void run(() =>
                    insertRow('dash_posts', {
                        product: content.product,
                        content_id: content.id,
                        channel_id: ch?.id ?? null,
                        platform: ch?.platform ?? platform,
                        title: content.title.slice(0, 200),
                        posted_at: date,
                        status: done ? 'da_dang' : 'len_lich',
                    }),
                );
            }}
        >
            <div className="text-sm font-extrabold">Thêm lần đăng</div>
            <div className="grid sm:grid-cols-2 gap-2">
                <Field label="Kênh">
                    <select value={channel} onChange={e => setChannel(e.target.value)} className={inputCls}>
                        {usable.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.name} ({PLATFORM[c.platform]})
                            </option>
                        ))}
                        <option value="">Khác (chưa có trong tab Kênh)</option>
                    </select>
                </Field>
                {!ch && (
                    <Field label="Nền tảng">
                        <select value={platform} onChange={e => setPlatform(e.target.value as Platform)} className={inputCls}>
                            {(Object.keys(PLATFORM) as Platform[]).map(k => (
                                <option key={k} value={k}>
                                    {PLATFORM[k]}
                                </option>
                            ))}
                        </select>
                    </Field>
                )}
                <Field label="Ngày">
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} />
                </Field>
            </div>
            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={done} onChange={e => setDone(e.target.checked)} className="w-[18px] h-[18px]" /> Đã đăng rồi (không phải lên lịch)
            </label>
            <Button type="submit" size="sm" variant="primary">
                <Plus className="w-4 h-4" /> Thêm
            </Button>
        </form>
    );
}
