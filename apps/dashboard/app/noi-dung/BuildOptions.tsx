'use client';

import { useEffect, useState } from 'react';
import { Loader2, RotateCcw, Square, Volume2 } from 'lucide-react';
import { playSample, stopSample } from '../lib/kokoro-web';
import { ACCENTS, CAPTIONS, DEFAULT_OPTIONS, LIMITS, normalizeOptions, PACES, VOICES, type Accent, type VideoOptions } from '../lib/video-options';

const KEY = 'dash-video-options';
const SWATCH: Record<Accent, string> = { lime: '#C6F432', sky: '#B9D8FF', peach: '#FFB86B', mint: '#B8F0D0', violet: '#D8C8FF' };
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

const row = 'flex items-center gap-2 flex-wrap';
const label = 'w-28 shrink-0 font-bold';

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
                <select value={options.voice} onChange={e => onChange({ voice: e.target.value })} className="flex-1 min-w-32 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm" aria-label="Giọng tiếng Anh">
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
    const toggle = (k: 'sfx' | 'progress' | 'aiLabel', name: string) => (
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
                        <button key={p.id} type="button" onClick={() => onChange({ speed: p.speed, gap: p.gap, sceneGap: p.sceneGap })} className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${pace === p.id ? 'bg-ink text-white' : 'bg-surface'}`}>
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
                            <button key={c} type="button" onClick={() => onChange({ captions: c })} className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-bold ${options.captions === c ? 'bg-ink text-white' : 'bg-surface'}`}>
                                {CAPTION_LABEL[c]}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={row}>
                    <span className={label}>Màu nhấn</span>
                    <div className="flex gap-2">
                        {ACCENTS.map(a => (
                            <button key={a} type="button" aria-label={a} aria-pressed={options.accent === a} title={a} onClick={() => onChange({ accent: a })} style={{ background: SWATCH[a] }} className={`w-7 h-7 rounded-full border-2 border-ink ${options.accent === a ? 'ring-2 ring-offset-2 ring-ink' : ''}`} />
                        ))}
                    </div>
                </div>
                <label className={row}>
                    <span className={label}>Nhãn góc trên</span>
                    <input value={options.tag} maxLength={24} onChange={e => onChange({ tag: e.target.value })} onBlur={() => !options.tag.trim() && onChange({ tag: DEFAULT_OPTIONS.tag })} className="flex-1 min-w-24 h-8 rounded-lg border-2 border-ink bg-surface px-2 text-sm" />
                </label>
                <div className="flex gap-4 flex-wrap pt-0.5">
                    {toggle('sfx', 'Tiếng động')}
                    {toggle('progress', 'Thanh tiến trình')}
                    {toggle('aiLabel', 'Nhãn "Giọng AI"')}
                </div>
            </div>

            <button type="button" onClick={() => onChange(DEFAULT_OPTIONS)} className="inline-flex items-center gap-1 font-bold underline">
                <RotateCcw className="w-3.5 h-3.5" /> Về mặc định
            </button>
        </div>
    );
}
