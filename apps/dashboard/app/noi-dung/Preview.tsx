'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { loadStudio, type PreviewHandle } from '../lib/lexvid-web';
import { inputCls } from '../components/ui';
import type { Scene } from '../lib/script';
import type { VideoOptions } from '../lib/video-options';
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
export function Preview({ title, hook, scenes, options }: { title: string; hook: string | null; scenes: Scene[]; options: VideoOptions }) {
    const box = useRef<HTMLDivElement>(null);
    const handle = useRef<PreviewHandle | null>(null);
    const sizeOf = useRef<Size | null>(null);
    const [size, setSize] = useState<Size>('9:16');
    const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
    const [problem, setProblem] = useState('');

    // Stop the player when the panel closes
    useEffect(() => () => handle.current?.destroy(), []);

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
    }, [scenes, options, size, title, hook]);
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
            <div ref={box} className={size === '16:9' ? 'max-w-xl' : size === '1:1' ? 'max-w-sm' : 'max-w-[300px]'} />
        </div>
    );
}
