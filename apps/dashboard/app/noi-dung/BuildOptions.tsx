'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, RotateCcw, Square, Volume2 } from 'lucide-react';
import { CLIP_EXT, EVENT as CLIPS_EVENT, clipName, deleteClip, loadClips, putClip } from '../lib/clips';
import { EVENT as IMAGES_EVENT, getImages, imageName, readImage, saveImages, type ImageMap } from '../lib/images';
import { deleteRow, insertRowId, updateRow, useRows } from '../lib/data';
import { playSample, stopSample } from '../lib/kokoro-web';
import { matchesPreset, presetNameError, type Preset } from '../lib/video-presets';
import {
    activeStyle,
    ACCENTS,
    CAPTION_LOOKS,
    CAPTION_POS,
    QUALITIES,
    MUSIC_LEVELS,
    FILLS,
    CAPTION_SIZES,
    CAPTIONS,
    DEFAULT_OPTIONS,
    STYLE_PRESETS,
    BACKDROPS,
    COVER_LAYOUTS,
    DECORS,
    FONTS,
    LIMITS,
    MOTIONS,
    normalizeOptions,
    IMAGE_MAX,
    IMAGE_PREFIXES,
    PACES,
    PROGRESS_STYLES,
    SCENE_STYLES,
    SHAPES,
    VARIETIES,
    TRANSITIONS,
    VOICES,
    WATERMARK_POS,
    WATERMARKS,
    type Accent,
    type VideoOptions,
} from '../lib/video-options';

const KEY = 'dash-video-options';
const SWATCH: Record<Accent, string> = {
    lime: '#C6F432',
    sky: '#B9D8FF',
    peach: '#FFB86B',
    mint: '#B8F0D0',
    violet: '#D8C8FF',
    vang: '#FFE45C',
    cam: '#FF8A3D',
    hong: '#FF9EC7',
    'xanh-duong': '#6AA8FF',
    do: '#FF6B6B',
};
const CAPTION_LABEL: Record<(typeof CAPTIONS)[number], string> = { word: 'Sáng từng chữ', line: 'Cả dòng', off: 'Không phụ đề' };

/** Build options, remembered in this browser; both ways of building use them. */
export function useBuildOptions() {
    const [options, setOptions] = useState<VideoOptions>(DEFAULT_OPTIONS);
    useEffect(() => {
        try {
            const saved = localStorage.getItem(KEY);
            // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved choice once on the client
            if (saved) setOptions(normalizeOptions(JSON.parse(saved)));
        } catch {
            // Ignore: private window or bad data, the defaults stay.
        }
    }, []);
    const set = (patch: Partial<VideoOptions>) =>
        setOptions(prev => {
            const next = normalizeOptions({ ...prev, ...patch });
            try {
                localStorage.setItem(KEY, JSON.stringify(next));
            } catch {
                // Ignore.
            }
            return next;
        });
    return [options, set] as const;
}

/** Read a logo file as a data URL, or say in Vietnamese why it cannot be used. */
export function readLogo(file: File): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
    const kinds: Record<string, true> = { 'image/png': true, 'image/svg+xml': true, 'image/webp': true };
    if (!kinds[file.type]) return Promise.resolve({ ok: false, error: 'Chỉ nhận ảnh PNG, SVG hoặc WebP.' });
    if (file.size > 200 * 1024) return Promise.resolve({ ok: false, error: `Ảnh nặng ${Math.round(file.size / 1024)} KB, tối đa 200 KB.` });
    return new Promise(resolve => {
        const r = new FileReader();
        r.onload = () => {
            const url = String(r.result);
            if (url.length > IMAGE_MAX || !IMAGE_PREFIXES.some(p => url.startsWith(p))) resolve({ ok: false, error: 'Không đọc được ảnh này.' });
            else resolve({ ok: true, url });
        };
        r.onerror = () => resolve({ ok: false, error: 'Không đọc được ảnh này.' });
        r.readAsDataURL(file);
    });
}

function LogoPicker({ options, onChange }: { options: VideoOptions; onChange: (patch: Partial<VideoOptions>) => void }) {
    const [error, setError] = useState('');
    return (
        <div className={row}>
            <span className={label}>Logo ảnh</span>
            {options.watermarkImage ? (
                <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={options.watermarkImage} alt="Logo đã chọn" className="h-8 max-w-24 object-contain border-2 border-ink rounded bg-surface" />
                    <button type="button" onClick={() => onChange({ watermarkImage: '', watermark: 'chu' })} className="font-bold underline">
                        Bỏ logo
                    </button>
                </>
            ) : (
                <label className="cursor-pointer rounded-full border-2 border-ink bg-surface px-3 py-0.5 font-bold">
                    Chọn logo…
                    <input
                        type="file"
                        accept="image/png,image/svg+xml,image/webp"
                        className="sr-only"
                        onChange={async e => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const r = await readLogo(file);
                            if (r.ok) {
                                setError('');
                                onChange({ watermarkImage: r.url, watermark: 'anh' });
                            } else setError(r.error);
                        }}
                    />
                </label>
            )}
            {error && <span className="text-danger font-bold">{error}</span>}
            <span className="w-full text-muted">PNG, SVG hoặc WebP, tối đa 200 KB. Logo được lưu cùng các tuỳ chọn này.</span>
        </div>
    );
}

/** "Hình của tôi": pictures for the `hình` scene, kept in this browser (lib/images.ts). Use one with "CHỮ: ten-file.png". */
export function ImageLibrary() {
    const [images, setImages] = useState<ImageMap>({});
    const [error, setError] = useState('');
    useEffect(() => {
        const load = () => setImages(getImages());
        load();
        window.addEventListener(IMAGES_EVENT, load);
        return () => window.removeEventListener(IMAGES_EVENT, load);
    }, []);
    const add = async (file: File) => {
        const name = imageName(file.name);
        if (!name) return setError('Tên file chỉ dùng chữ không dấu, số, gạch ngang hoặc chấm (ví dụ cat-meo.png), đuôi png, jpg, webp hoặc svg.');
        const r = await readImage(file);
        if (!r.ok) return setError(r.error);
        const e = saveImages({ ...getImages(), [name]: r.url });
        setError(e ?? '');
    };
    const names = Object.keys(images);
    return (
        <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold">Hình của tôi</span>
                <label className="cursor-pointer rounded-full border-2 border-ink bg-surface px-3 py-0.5 font-bold">
                    Thêm hình…
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        multiple
                        className="sr-only"
                        onChange={async e => {
                            const files = [...(e.target.files ?? [])];
                            e.target.value = '';
                            for (const f of files) await add(f);
                        }}
                    />
                </label>
                {error && <span className="text-danger font-bold">{error}</span>}
            </div>
            <p className="text-muted">
                Trong kịch bản: <code>KIỂU: hình</code> và <code>CHỮ: ten-file.png</code> (dòng CHỮ còn lại là chú thích). Hình được thu nhỏ và lưu trong trình duyệt này, chỉ những hình kịch bản dùng
                mới gửi đi dựng. Chỉ dùng hình bạn có quyền dùng.
            </p>
            {names.length > 0 && (
                <ul className="flex gap-2 flex-wrap">
                    {names.map(n => (
                        <li key={n} className="flex items-center gap-1 rounded-lg border-2 border-ink bg-surface p-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={images[n]} alt={n} className="h-8 w-8 object-contain" />
                            <code>{n}</code>
                            <button
                                type="button"
                                aria-label={`Xoá hình ${n}`}
                                onClick={() => {
                                    const m = getImages();
                                    delete m[n];
                                    saveImages(m);
                                }}
                                className="px-1 font-bold"
                            >
                                ×
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/** "Clip của tôi": clips you filmed for the `clip` scene, kept in this browser (lib/clips.ts). Use one with "CHỮ: ten-file.mp4". */
export function ClipLibrary() {
    const [clips, setClips] = useState<{ name: string; size: number }[]>([]);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        const load = () => void loadClips().then(setClips);
        load();
        window.addEventListener(CLIPS_EVENT, load);
        return () => window.removeEventListener(CLIPS_EVENT, load);
    }, []);
    const add = async (file: File) => {
        const name = clipName(file.name);
        if (!name || !CLIP_EXT.test(name)) return setError('Tên file chỉ dùng chữ không dấu, số, gạch ngang hoặc chấm (ví dụ canh-quay.mp4), đuôi mp4, mov, webm hoặc m4v.');
        setError((await putClip(name, file)) ?? '');
    };
    return (
        <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold">Clip của tôi</span>
                <label className="cursor-pointer rounded-full border-2 border-ink bg-surface px-3 py-0.5 font-bold">
                    {busy ? 'Đang lưu…' : 'Thêm clip…'}
                    <input
                        type="file"
                        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
                        multiple
                        disabled={busy}
                        className="sr-only"
                        onChange={async e => {
                            const files = [...(e.target.files ?? [])];
                            e.target.value = '';
                            setBusy(true);
                            for (const f of files) await add(f);
                            setBusy(false);
                        }}
                    />
                </label>
                {error && <span className="text-danger font-bold">{error}</span>}
            </div>
            <p className="text-muted">
                Trong kịch bản: <code>KIỂU: clip</code> và <code>CHỮ: ten-file.mp4</code> (dòng CHỮ còn lại là chú thích). Clip phát từ đầu trong lúc cảnh chạy (lặp lại nếu cảnh dài hơn), tắt tiếng
                của clip; lời nói là giọng bạn thu hoặc giọng AI. Mỗi clip tối đa 40 MB, nên quay ngắn (khoảng 10 giây). Clip lưu trong trình duyệt này; dựng trên GitHub sẽ tải lên đúng những clip
                kịch bản dùng. Chỉ dùng hình ảnh bạn có quyền dùng.
            </p>
            {clips.length > 0 && (
                <ul className="flex gap-2 flex-wrap">
                    {clips.map(c => (
                        <li key={c.name} className="flex items-center gap-1 rounded-lg border-2 border-ink bg-surface px-2 py-1">
                            <code>{c.name}</code>
                            <span className="text-muted">{(c.size / 1024 / 1024).toFixed(1)} MB</span>
                            <button type="button" aria-label={`Xoá clip ${c.name}`} onClick={() => void deleteClip(c.name)} className="px-1 font-bold">
                                ×
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const row = 'flex items-center gap-2 flex-wrap';
const label = 'w-28 shrink-0 font-bold';

/** One-click looks, always in view (not inside the folded options): pick one, or go back to the default. */
export function StyleBar({ options, onChange }: { options: VideoOptions; onChange: (o: Partial<VideoOptions>) => void }) {
    const active = activeStyle(options);
    return (
        <div className="mt-2 flex items-center gap-2 flex-wrap text-sm">
            <span className="font-extrabold">Phong cách:</span>
            {STYLE_PRESETS.map(p => (
                <button
                    key={p.id}
                    type="button"
                    aria-pressed={active === p.id}
                    onClick={() => onChange(p.options)}
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 font-bold ${active === p.id ? 'bg-ink text-white' : 'bg-surface'}`}
                >
                    <span style={{ background: p.swatch }} className="w-3.5 h-3.5 rounded-full border border-ink/60" />
                    {p.label}
                </button>
            ))}
            {!active && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold">Đã chỉnh tay</span>}
            <button type="button" onClick={() => onChange(DEFAULT_OPTIONS)} className="inline-flex items-center gap-1 text-xs font-bold underline">
                <RotateCcw className="w-3.5 h-3.5" /> Về mặc định
            </button>
        </div>
    );
}

const btn = 'rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 font-bold disabled:opacity-50';

/** Named option sets kept in Supabase: pick one, save the current choices as one, and the content item remembers its pick. */
export function PresetBar({
    product,
    presetId,
    options,
    onApply,
    onLink,
}: {
    product: string;
    presetId: string | null;
    options: VideoOptions;
    onApply: (o: VideoOptions) => void;
    onLink: (id: string | null) => Promise<void>;
}) {
    const { rows, error: loadError, reload } = useRows<Preset>('dash_video_presets', product, { column: 'name' });
    const [picked, setPicked] = useState<string | null>(presetId);
    const [name, setName] = useState('');
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');
    const applied = useRef(false);
    const presets = rows ?? [];
    const current = presets.find(p => p.id === picked) ?? null;

    // Open a content item that already has a preset: use it once the list has loaded
    useEffect(() => {
        if (applied.current || !rows) return;
        applied.current = true;
        const p = rows.find(x => x.id === presetId);
        if (p) onApply(normalizeOptions(p.options));
    }, [rows, presetId, onApply]);

    const run = async (fn: () => Promise<void>) => {
        setError('');
        try {
            await fn();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };
    const pick = (id: string) =>
        run(async () => {
            const p = presets.find(x => x.id === id) ?? null;
            await onLink(p ? p.id : null);
            setPicked(p ? p.id : null);
            if (p) onApply(normalizeOptions(p.options));
        });
    const create = () =>
        run(async () => {
            const bad = presetNameError(name, presets);
            if (bad) throw new Error(bad);
            const id = await insertRowId('dash_video_presets', { product, name: name.trim(), options });
            reload();
            await onLink(id);
            setPicked(id);
            setName('');
            setAdding(false);
        });
    const update = () =>
        run(async () => {
            if (!current) return;
            await updateRow('dash_video_presets', current.id, { options });
            reload();
        });
    const remove = () =>
        run(async () => {
            if (!current || !window.confirm(`Xoá mẫu "${current.name}"? Các bài đang dùng mẫu này sẽ giữ nguyên tuỳ chỉnh hiện tại.`)) return;
            await deleteRow('dash_video_presets', current.id);
            setPicked(null);
            reload();
        });

    if (loadError) return <p className="text-xs text-muted">Chưa dùng được mẫu dựng ({loadError}). Chạy migration 0010 trong Supabase rồi tải lại trang.</p>;
    return (
        <div className="space-y-1.5">
            <div className={row}>
                <span className={label}>Mẫu dựng</span>
                <select value={picked ?? ''} onChange={e => pick(e.target.value)} className="flex-1 min-w-32 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm">
                    <option value="">Tự chỉnh (không dùng mẫu)</option>
                    {presets.map(p => (
                        <option key={p.id} value={p.id}>
                            {p.name}
                        </option>
                    ))}
                </select>
                {current && !matchesPreset(options, current) && (
                    <button type="button" onClick={update} className={btn}>
                        Cập nhật mẫu
                    </button>
                )}
                {current && (
                    <button type="button" onClick={remove} className={btn}>
                        Xoá mẫu
                    </button>
                )}
                {!adding && (
                    <button type="button" onClick={() => setAdding(true)} className={btn}>
                        Lưu thành mẫu mới
                    </button>
                )}
            </div>
            {current && !matchesPreset(options, current) && (
                <p className="text-xs text-muted">Bạn đã chỉnh khác mẫu &quot;{current.name}&quot;. Bấm Cập nhật mẫu để lưu thay đổi, hoặc chọn lại mẫu để quay về.</p>
            )}
            {adding && (
                <div className={row}>
                    <input
                        value={name}
                        maxLength={40}
                        onChange={e => setName(e.target.value)}
                        placeholder="Tên mẫu, ví dụ: Chậm rãi giọng nam"
                        className="flex-1 min-w-32 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    />
                    <button type="button" onClick={create} className={btn}>
                        Lưu
                    </button>
                    <button type="button" onClick={() => setAdding(false)} className={btn}>
                        Huỷ
                    </button>
                </div>
            )}
            {error && <p className="text-xs text-danger">{error}</p>}
        </div>
    );
}

function Slider({ name, hint, k, value, unit, onChange }: { name: string; hint: string; k: keyof typeof LIMITS; value: number; unit: string; onChange: (v: number) => void }) {
    return (
        <label className={row} title={hint}>
            <span className={label}>{name}</span>
            <input type="range" min={LIMITS[k][0]} max={LIMITS[k][1]} step={0.05} value={value} onChange={e => onChange(Number(e.target.value))} className="flex-1 min-w-24 accent-ink" />
            <span className="w-14 text-right tabular-nums">
                {value.toFixed(2)}
                {unit}
            </span>
        </label>
    );
}

function VoicePicker({ options, onChange }: { options: VideoOptions; onChange: (patch: Partial<VideoOptions>) => void }) {
    const [state, setState] = useState('');
    const [error, setError] = useState('');
    const busy = !!state;
    const hear = async () => {
        setError('');
        try {
            await playSample(options.voice, options.speed, setState);
        } catch (e) {
            setError(`Không nghe thử được: ${e instanceof Error ? e.message : String(e)}`);
        } finally {
            setState('');
        }
    };
    return (
        <div className="space-y-1">
            <div className={row}>
                <span className={label}>Giọng tiếng Anh</span>
                <select
                    value={options.voice}
                    onChange={e => onChange({ voice: e.target.value })}
                    className="flex-1 min-w-32 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    aria-label="Giọng tiếng Anh"
                >
                    {VOICES.map(v => (
                        <option key={v.id} value={v.id}>
                            {v.label}
                        </option>
                    ))}
                </select>
                {busy ? (
                    <button type="button" onClick={stopSample} className="inline-flex items-center gap-1 font-bold underline">
                        <Square className="w-3.5 h-3.5" /> Dừng
                    </button>
                ) : (
                    <button type="button" onClick={() => void hear()} className="inline-flex items-center gap-1 font-bold underline">
                        <Volume2 className="w-3.5 h-3.5" /> Nghe thử
                    </button>
                )}
            </div>
            {busy && (
                <p className="inline-flex items-center gap-1.5 font-bold">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> {state}
                </p>
            )}
            {error && <p className="text-danger font-bold">{error}</p>}
            <p>Nghe thử đọc hai câu mẫu bằng tốc độ đang chọn; lần đầu phải tải model ~90 MB. Máy dựng bằng GitHub cũng dùng đúng giọng này.</p>
        </div>
    );
}

export function BuildOptionsPanel({ options, onChange }: { options: VideoOptions; onChange: (patch: Partial<VideoOptions>) => void }) {
    const pace = PACES.find(p => p.speed === options.speed && p.gap === options.gap && p.sceneGap === options.sceneGap)?.id;
    const toggle = (k: 'sfx' | 'progress' | 'aiLabel' | 'counter' | 'drift', name: string) => (
        <label className="inline-flex items-center gap-1.5 font-bold">
            <input type="checkbox" checked={options[k]} onChange={e => onChange({ [k]: e.target.checked })} className="accent-ink w-4 h-4" /> {name}
        </label>
    );
    return (
        <div className="space-y-3 text-xs text-ink-2">
            <p>Chọn một lần, dùng cho cả hai cách dựng và được nhớ trên trình duyệt này.</p>

            <div className="space-y-1.5">
                <div className="font-extrabold text-ink">Nhịp</div>
                <div className="flex gap-1.5 flex-wrap">
                    {PACES.map(p => (
                        <button
                            key={p.id}
                            type="button"
                            onClick={() => onChange({ speed: p.speed, gap: p.gap, sceneGap: p.sceneGap })}
                            className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${pace === p.id ? 'bg-ink text-white' : 'bg-surface'}`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
                <VoicePicker options={options} onChange={onChange} />
                <Slider name="Tốc độ giọng Anh" hint="Càng nhỏ càng chậm" k="speed" value={options.speed} unit="×" onChange={speed => onChange({ speed })} />
                <Slider name="Nghỉ giữa câu" hint="Khoảng lặng giữa các câu trong một cảnh" k="gap" value={options.gap} unit="s" onChange={gap => onChange({ gap })} />
                <Slider name="Nghỉ giữa cảnh" hint="Khoảng lặng sau mỗi cảnh, trước khi sang cảnh mới" k="sceneGap" value={options.sceneGap} unit="s" onChange={sceneGap => onChange({ sceneGap })} />
                <Slider name="Lặng đầu video" hint="Trước chữ đầu tiên" k="lead" value={options.lead} unit="s" onChange={lead => onChange({ lead })} />
            </div>

            <div className="space-y-1.5">
                <div className="font-extrabold text-ink">Hình</div>
                <div className={row}>
                    <span className={label}>Phụ đề</span>
                    <div className="flex gap-1.5 flex-wrap">
                        {CAPTIONS.map(c => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => onChange({ captions: c })}
                                className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.captions === c ? 'bg-ink text-white' : 'bg-surface'}`}
                            >
                                {CAPTION_LABEL[c]}
                            </button>
                        ))}
                    </div>
                </div>
                {options.captions !== 'off' && (
                    <>
                        <div className={row}>
                            <span className={label}>Kiểu chữ</span>
                            <div className="flex gap-1.5 flex-wrap">
                                {CAPTION_LOOKS.map(l => (
                                    <button
                                        key={l.id}
                                        type="button"
                                        onClick={() => onChange({ captionLook: l.id })}
                                        className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.captionLook === l.id ? 'bg-ink text-white' : 'bg-surface'}`}
                                    >
                                        {l.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {options.captions === 'line' && (options.captionLook === 'karaoke' || options.captionLook === 'bong-bong') && (
                            <p className="text-xs text-muted">Kiểu này cần chế độ &quot;Sáng từng chữ&quot;; ở &quot;Cả dòng&quot; nó vẽ như kiểu Khung.</p>
                        )}
                        <div className={row}>
                            <span className={label}>Vị trí, cỡ</span>
                            <select
                                value={options.captionPos}
                                onChange={e => onChange({ captionPos: e.target.value as VideoOptions['captionPos'] })}
                                className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                            >
                                {CAPTION_POS.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.label}
                                    </option>
                                ))}
                            </select>
                            <div className="flex gap-1.5">
                                {CAPTION_SIZES.map(z => (
                                    <button
                                        key={z.id}
                                        type="button"
                                        onClick={() => onChange({ captionSize: z.id })}
                                        className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.captionSize === z.id ? 'bg-ink text-white' : 'bg-surface'}`}
                                    >
                                        {z.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        {options.captions === 'word' && (
                            <label className={row} title="Số chữ tối đa trên một trang phụ đề. Tự động: máy chia theo thời gian.">
                                <span className={label}>Chữ mỗi trang</span>
                                <input
                                    type="range"
                                    min={2}
                                    max={8}
                                    step={1}
                                    value={options.captionWords || 2}
                                    onChange={e => onChange({ captionWords: Number(e.target.value) })}
                                    className="flex-1 min-w-24 accent-ink"
                                />
                                <span className="w-14 text-right tabular-nums">{options.captionWords ? options.captionWords : 'tự động'}</span>
                            </label>
                        )}
                    </>
                )}
                <div className={row}>
                    <span className={label}>Hình khối</span>
                    <select value={options.shape} onChange={e => onChange({ shape: e.target.value as VideoOptions['shape'] })} className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm">
                        {SHAPES.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row}>
                    <span className={label}>Nền</span>
                    <select
                        value={options.backdrop}
                        onChange={e => onChange({ backdrop: e.target.value as VideoOptions['backdrop'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {BACKDROPS.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row}>
                    <span className={label}>Font chữ</span>
                    <select value={options.font} onChange={e => onChange({ font: e.target.value as VideoOptions['font'] })} className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm">
                        {FONTS.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row}>
                    <span className={label}>Chuyển cảnh</span>
                    <select
                        value={options.transition}
                        onChange={e => onChange({ transition: e.target.value as VideoOptions['transition'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {TRANSITIONS.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row} title="Độ nảy khi chữ và thẻ hiện ra">
                    <span className={label}>Độ nảy</span>
                    <div className="flex gap-1.5">
                        {MOTIONS.map(m => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => onChange({ motion: m.id })}
                                className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.motion === m.id ? 'bg-ink text-white' : 'bg-surface'}`}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={row}>
                    <span className={label}>Màu nhấn</span>
                    <div className="flex gap-2">
                        {ACCENTS.map(a => (
                            <button
                                key={a}
                                type="button"
                                aria-label={a}
                                aria-pressed={options.accent === a}
                                title={a}
                                onClick={() => onChange({ accent: a })}
                                style={{ background: SWATCH[a] }}
                                className={`w-7 h-7 rounded-full border-2 border-ink ${options.accent === a ? 'ring-2 ring-offset-2 ring-ink' : ''}`}
                            />
                        ))}
                    </div>
                </div>
                <label className={row}>
                    <span className={label}>Nhãn góc trên</span>
                    <input
                        value={options.tag}
                        maxLength={24}
                        onChange={e => onChange({ tag: e.target.value })}
                        placeholder="Để trống = không hiện"
                        className="flex-1 min-w-24 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    />
                </label>
                <div className={row}>
                    <span className={label}>Kiểu tiến trình</span>
                    <select
                        value={options.progressStyle}
                        onChange={e => onChange({ progressStyle: e.target.value as VideoOptions['progressStyle'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {PROGRESS_STYLES.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row} title="Hình nhỏ vẽ tay quanh khung cảnh; vòng khoanh ở cảnh sai-đúng và so sánh">
                    <span className={label}>Trang trí</span>
                    <div className="flex gap-1.5">
                        {DECORS.map(d => (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => onChange({ decor: d.id })}
                                className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.decor === d.id ? 'bg-ink text-white' : 'bg-surface'}`}
                            >
                                {d.label.replace(' (mặc định)', '')}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={row}>
                    <span className={label}>Bố cục cảnh</span>
                    <select
                        value={options.variety}
                        onChange={e => onChange({ variety: e.target.value as VideoOptions['variety'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {VARIETIES.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row}>
                    <span className={label}>Chi tiết cảnh</span>
                    <select
                        value={options.sceneStyle}
                        onChange={e => onChange({ sceneStyle: e.target.value as VideoOptions['sceneStyle'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {SCENE_STYLES.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row}>
                    <span className={label}>Bố cục ảnh bìa</span>
                    <select
                        value={options.coverLayout}
                        onChange={e => onChange({ coverLayout: e.target.value as VideoOptions['coverLayout'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {COVER_LAYOUTS.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={row}>
                    <span className={label}>Dấu góc</span>
                    <select
                        value={options.watermark}
                        onChange={e => onChange({ watermark: e.target.value as VideoOptions['watermark'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {WATERMARKS.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>
                {options.watermark !== 'khong' && (
                    <>
                        {options.watermark === 'chu' ? (
                            <label className={row}>
                                <span className={label}>Chữ dấu góc</span>
                                <input
                                    value={options.watermarkText}
                                    maxLength={20}
                                    onChange={e => onChange({ watermarkText: e.target.value })}
                                    className="flex-1 min-w-24 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                                />
                            </label>
                        ) : (
                            <LogoPicker options={options} onChange={onChange} />
                        )}
                        <div className={row}>
                            <span className={label}>Vị trí, độ đậm</span>
                            <select
                                value={options.watermarkPos}
                                onChange={e => onChange({ watermarkPos: e.target.value as VideoOptions['watermarkPos'] })}
                                className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                            >
                                {WATERMARK_POS.map(p => (
                                    <option key={p.id} value={p.id}>
                                        {p.label}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="range"
                                min={0.4}
                                max={1}
                                step={0.1}
                                value={options.watermarkOpacity}
                                onChange={e => onChange({ watermarkOpacity: Number(e.target.value) })}
                                className="flex-1 min-w-24 accent-ink"
                            />
                        </div>
                    </>
                )}
                <div className={row}>
                    <span className={label}>Chất lượng hình</span>
                    <select
                        value={options.quality}
                        onChange={e => onChange({ quality: e.target.value as VideoOptions['quality'] })}
                        className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm"
                    >
                        {QUALITIES.map(q => (
                            <option key={q.id} value={q.id}>
                                {q.label}
                            </option>
                        ))}
                    </select>
                    <span className="text-xs text-muted">Bản dựng trên GitHub tự hạ xuống 720p nếu file vượt 45 MB.</span>
                </div>
                <div className={row}>
                    <span className={label}>Khung dọc</span>
                    <select value={options.fill} onChange={e => onChange({ fill: e.target.value as VideoOptions['fill'] })} className="h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm">
                        {FILLS.map(q => (
                            <option key={q.id} value={q.id}>
                                {q.label}
                            </option>
                        ))}
                    </select>
                    <span className="text-xs text-muted">Chỉ khung 9:16: vùng nội dung cao hơn, chữ và thẻ to ra cho đỡ trống.</span>
                </div>
                <div className={row}>
                    <span className={label}>Độ to nhạc nền</span>
                    <div className="flex gap-1.5">
                        {MUSIC_LEVELS.map(m => (
                            <button
                                key={m.id}
                                type="button"
                                onClick={() => onChange({ musicLevel: m.id })}
                                className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.musicLevel === m.id ? 'bg-ink text-white' : 'bg-surface'}`}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>
                    <span className="text-xs text-muted">Chỉ có tác dụng khi bạn chọn file nhạc ở mục &quot;Để máy dựng&quot;; nhạc tự nhỏ lại khi có lời.</span>
                </div>
                <div className="flex gap-4 flex-wrap pt-0.5">
                    {toggle('sfx', 'Tiếng động')}
                    {toggle('progress', 'Thanh tiến trình')}
                    {toggle('aiLabel', 'Nhãn "Giọng AI"')}
                    {toggle('counter', 'Số thứ tự mục (2/5)')}
                    {toggle('drift', 'Máy quay trôi nhẹ')}
                </div>
            </div>

            <button type="button" onClick={() => onChange(DEFAULT_OPTIONS)} className="inline-flex items-center gap-1 font-bold underline">
                <RotateCcw className="w-3.5 h-3.5" /> Về mặc định
            </button>
        </div>
    );
}
