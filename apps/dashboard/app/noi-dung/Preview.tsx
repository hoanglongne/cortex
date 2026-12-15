'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { loadStudio, type PreviewHandle } from '../lib/lexvid-web';
import { EVENT as CLIPS_EVENT, loadClips } from '../lib/clips';
import { EVENT as IMAGES_EVENT } from '../lib/images';
import { inputCls } from '../components/ui';
import type { Scene } from '../lib/script';
import { STYLE_PRESETS, type VideoOptions } from '../lib/video-options';
import { buildSpec, timeline, type Size } from '../lib/video-spec';

/** How long a spoken part takes when nothing is recorded yet: about 2.5 words a second (the voice speed scales it). */
const estimate = (text: string, speed: number) => Math.max(0.6, text.split(/\s+/).filter(Boolean).length / (2.5 * (speed / 0.92)));

const SIZES: [Size, string][] = [
    ['9:16', 'Dọc 9:16'],
    ['1:1', 'Vuông 1:1'],
    ['16:9', 'Ngang 16:9'],
];

/**
 * Live preview of the script with the build options. Picture, captions and UI sounds are the
 * real ones; the voices are not played and the timing is an estimate (the build uses the real voices).
 */
export function Preview({ title, hook, scenes, options, onApply }: { title: string; hook: string | null; scenes: Scene[]; options: VideoOptions; onApply?: (patch: Partial<VideoOptions>) => void }) {
    const box = useRef<HTMLDivElement>(null);
    const handle = useRef<PreviewHandle | null>(null);
    const sizeOf = useRef<Size | null>(null);
    const [size, setSize] = useState<Size>('9:16');
    const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
    const [problem, setProblem] = useState('');
    // Only in this preview: shade where the TikTok buttons and caption cover a 9:16 video
    const [safe, setSafe] = useState(false);
    const [grid, setGrid] = useState(false);

    // Stop the player when the panel closes
    useEffect(() => () => handle.current?.destroy(), []);

    // A picture added or removed in "Hình của tôi" redraws the preview
    const [imagesRev, setImagesRev] = useState(0);
    useEffect(() => {
        const bump = () => setImagesRev(n => n + 1);
        window.addEventListener(IMAGES_EVENT, bump);
        window.addEventListener(CLIPS_EVENT, bump);
        // The clips are in IndexedDB: read them once, then draw again with their URLs
        void loadClips().then(c => c.length && bump());
        return () => {
            window.removeEventListener(IMAGES_EVENT, bump);
            window.removeEventListener(CLIPS_EVENT, bump);
        };
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void (async () => {
                try {
                    const parts = scenes.flatMap(s => s.parts);
                    if (parts.length === 0 && !scenes.length) {
                        setProblem('Chưa có kịch bản để xem.');
                        return;
                    }
                    const t = timeline(
                        scenes,
                        parts.map(p => estimate(p.text, options.speed)),
                        options,
                    );
                    const spec = buildSpec({ title, hook }, scenes, t, { size, aiVoice: parts.some(p => p.lang === 'en'), options });
                    const studio = await loadStudio();
                    if (!box.current) return;
                    if (handle.current && sizeOf.current === size) {
                        const errors = handle.current.update(spec);
                        setProblem(errors.join('; '));
                    } else {
                        handle.current?.destroy();
                        handle.current = studio.mountPreview(box.current, spec);
                        sizeOf.current = size;
                        setProblem('');
                    }
                    setState('ready');
                } catch (e) {
                    setState('error');
                    setProblem(e instanceof Error ? e.message : String(e));
                }
            })();
        }, 350);
        return () => clearTimeout(timer);
    }, [scenes, options, size, title, hook, imagesRev]);
    return (
        <div className="space-y-2 text-xs text-ink-2">
            <p>
                Hình, phụ đề và tiếng động giống bản dựng. <b>Chưa có giọng đọc</b>, và thời gian là ước lượng (bản dựng dùng độ dài giọng thật). Sửa kịch bản hay tuỳ chỉnh là hình đổi theo.
            </p>
            <select value={size} onChange={e => setSize(e.target.value as Size)} className={`${inputCls} h-8 text-sm w-40`} aria-label="Khung xem trước">
                {SIZES.map(([v, label]) => (
                    <option key={v} value={v}>
                        {label}
                    </option>
                ))}
            </select>
            {state === 'loading' && (
                <p className="inline-flex items-center gap-1.5 font-bold">
                    <Loader2 className="w-4 h-4 animate-spin" /> Đang nạp bộ xem trước…
                </p>
            )}
            {problem && <p className="rounded-lg border-2 border-ink bg-peach px-2.5 py-1.5">{problem}</p>}
            {onApply && (
                <div className="space-y-2">
                    <button type="button" onClick={() => setGrid(g => !g)} className="rounded-full border-2 border-ink bg-surface px-3 py-0.5 font-bold">
                        {grid ? 'Đóng các phong cách' : 'Xem thử các phong cách'}
                    </button>
                    {grid && <StyleGrid title={title} hook={hook} scenes={scenes} options={options} onPick={onApply} />}
                </div>
            )}
            {size === '9:16' && (
                <label className="inline-flex items-center gap-1.5 font-bold">
                    <input type="checkbox" checked={safe} onChange={e => setSafe(e.target.checked)} className="accent-ink w-4 h-4" /> Hiện vùng nút TikTok
                </label>
            )}
            <div className="relative max-w-[300px]" style={size === '9:16' ? undefined : { display: 'contents' }}>
                <div ref={box} className={size === '16:9' ? 'max-w-xl' : size === '1:1' ? 'max-w-sm' : 'max-w-[300px]'} />
                {safe && size === '9:16' && (
                    <div aria-hidden className="pointer-events-none absolute inset-0">
                        <div className="absolute right-0 top-[52%] h-[36%] w-[14%] bg-danger/30 border-2 border-dashed border-danger" />
                        <div className="absolute bottom-0 left-0 h-[12%] w-full bg-danger/30 border-2 border-dashed border-danger" />
                    </div>
                )}
            </div>
        </div>
    );
}

/** The scene with the most items, near its end when they are all up: the moment that shows a look best */
function busiest(spec: { scenes: Record<string, unknown>[] }): number {
    const count = (sc: Record<string, unknown>) => ['items', 'messages', 'lines', 'rows', 'steps', 'options'].map(k => (sc[k] as unknown[] | undefined)?.length ?? 0).find(n => n > 0) ?? 0;
    const best = spec.scenes.reduce((a, sc) => (count(sc) > count(a) ? sc : a), spec.scenes[0]);
    return Math.max(0, (best.end as number) - 0.2);
}

/** A small preview of the open script in every style, all stopped on the same moment. Click one to use it. Players exist only while this is open. */
function StyleGrid({ title, hook, scenes, options, onPick }: { title: string; hook: string | null; scenes: Scene[]; options: VideoOptions; onPick: (patch: Partial<VideoOptions>) => void }) {
    const cells = useRef<(HTMLDivElement | null)[]>([]);
    useEffect(() => {
        const handles: PreviewHandle[] = [];
        let gone = false;
        void (async () => {
            try {
                const parts = scenes.flatMap(s => s.parts);
                const t = timeline(
                    scenes,
                    parts.map(p => estimate(p.text, options.speed)),
                    options,
                );
                const studio = await loadStudio();
                STYLE_PRESETS.forEach((p, i) => {
                    const el = cells.current[i];
                    if (gone || !el) return;
                    const o = { ...options, ...p.options };
                    const spec = buildSpec({ title, hook }, scenes, t, { size: '9:16', aiVoice: parts.some(x => x.lang === 'en'), options: o });
                    const h = studio.mountPreview(el, spec);
                    handles.push(h);
                    h.seek(busiest(spec as never));
                });
            } catch {
                /* the main preview shows the problem */
            }
        })();
        return () => {
            gone = true;
            handles.forEach(h => h.destroy());
        };
        // Opened once for the script as it is now: closing and opening again shows the latest
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    return (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {STYLE_PRESETS.map((p, i) => (
                <button key={p.id} type="button" onClick={() => onPick(p.options)} className="text-left space-y-1" aria-label={`Dùng phong cách ${p.label}`}>
                    <div ref={el => void (cells.current[i] = el)} className="pointer-events-none" />
                    <div className="font-bold text-ink">{p.label}</div>
                </button>
            ))}
        </div>
    );
}
