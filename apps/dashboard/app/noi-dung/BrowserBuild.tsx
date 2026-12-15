'use client';

import { useRef, useState } from 'react';
import { Download, Loader2, Monitor, X } from 'lucide-react';
import { Button, ErrorLine, inputCls } from '../components/ui';
import { slug, type Scene } from '../lib/script';
import { SR, decode, denoise, mix, normalize, split, trim, wav } from '../lib/video-audio';
import { loadClips } from '../lib/clips';
import { loadStudio } from '../lib/lexvid-web';
import type { VideoOptions } from '../lib/video-options';
import { buildSpec, timeline, type Size } from '../lib/video-spec';

const KOKORO = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';
const VOICE = 'af_heart';

type Tts = { generate: (text: string, o: { voice: string; speed: number }) => Promise<{ audio: Float32Array; sampling_rate: number }> };

const SIZES: [Size, string][] = [
    ['9:16', 'Dọc 9:16 (TikTok, Reels)'],
    ['1:1', 'Vuông 1:1'],
    ['16:9', 'Ngang 16:9'],
];

let tts: Promise<Tts> | null = null;
function loadTts(onStatus: (s: string) => void): Promise<Tts> {
    tts ??= (async () => {
        onStatus('Đang tải giọng đọc tiếng Anh (~90 MB lần đầu, sau đó có sẵn)…');
        const { KokoroTTS } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ KOKORO);
        return (await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm' })) as Tts;
    })();
    tts.catch(() => (tts = null));
    return tts;
}

const srtTime = (s: number) => {
    const ms = Math.round(s * 1000);
    const p = (n: number, w = 2) => String(n).padStart(w, '0');
    return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

type Out = { name: string; url: string; label: string };

/**
 * "Dựng ngay trên máy này" (experimental): the same video as the machine build, made in this
 * browser. Voice is read by Kokoro (WASM), the picture drawn by the Remotion web renderer.
 */
export function BrowserBuild({ title, hook, scenes, pieces, options }: { title: string; hook: string | null; scenes: Scene[]; pieces: number; options: VideoOptions }) {
    const [file, setFile] = useState<File | null>(null);
    const [size, setSize] = useState<Size>('9:16');
    const [clean, setClean] = useState(true);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [warnings, setWarnings] = useState<string[]>([]);
    const [outs, setOuts] = useState<Out[]>([]);
    const abort = useRef<AbortController | null>(null);
    const busy = !!status;

    const revoke = () => outs.forEach(o => URL.revokeObjectURL(o.url));

    const run = async () => {
        setError('');
        setWarnings([]);
        revoke();
        setOuts([]);
        if (pieces > 0 && !file) return setError(`Chọn file giọng bạn thu (${pieces} đoạn tiếng Việt) trước.`);
        const ctl = new AbortController();
        abort.current = ctl;
        const urls: string[] = [];
        try {
            const warn: string[] = [];
            await loadClips(); // the clips a script names are played from the saved ones
            let vi: Float32Array[] = [];
            if (pieces > 0 && file) {
                setStatus('Đang nghe file giọng và tách các đoạn…');
                const heard = await decode(file);
                const r = split(clean ? denoise(heard) : heard, pieces);
                vi = r.pieces;
                warn.push(...r.warnings);
            }
            const parts = scenes.flatMap(s => s.parts);
            const english = parts.some(p => p.lang === 'en') ? await loadTts(setStatus) : null;
            const audio: Float32Array[] = [];
            let v = 0;
            let done = 0;
            for (const p of parts) {
                if (ctl.signal.aborted) throw new Error('Đã huỷ.');
                if (p.lang === 'vi') audio.push(normalize(vi[v++]));
                else {
                    setStatus(`Đang đọc tiếng Anh ${++done}/${parts.filter(x => x.lang === 'en').length}…`);
                    const out = await english!.generate(p.text, { voice: options.voice, speed: options.speed });
                    if (out.sampling_rate !== SR) throw new Error(`Giọng đọc ra ${out.sampling_rate} Hz, cần ${SR} Hz.`);
                    audio.push(normalize(trim(out.audio)));
                }
            }
            const t = timeline(
                scenes,
                audio.map(a => a.length / SR),
                options,
            );
            const track = wav(mix(audio, t.place, t.duration));
            const audioUrl = URL.createObjectURL(new Blob([track], { type: 'audio/wav' }));
            urls.push(audioUrl);
            const spec = buildSpec({ title, hook }, scenes, t, { size, audio: audioUrl, aiVoice: parts.some(p => p.lang === 'en'), warnings: warn, options });
            setWarnings(warn);

            setStatus('Đang nạp bộ dựng hình…');
            const s = await loadStudio();
            setStatus('Đang dựng video 0%');
            const video = await s.renderVideo(spec, { signal: ctl.signal, onProgress: p => setStatus(`Đang dựng video ${Math.round(p * 100)}%`) });
            setStatus('Đang làm ảnh bìa…');
            const cover = await s.renderCover(spec);

            const name = slug(title) || 'video';
            const srt = t.cues.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(Math.min(c.end, t.duration))}\n${c.text}\n`).join('\n');
            const mk = (file: string, blob: Blob, label: string): Out => ({ name: file, url: URL.createObjectURL(blob), label });
            setOuts([
                mk(`${name}.${video.ext}`, video.blob, `Video (${video.ext})`),
                mk(`${name}.srt`, new Blob([srt], { type: 'application/x-subrip' }), 'Phụ đề (.srt)'),
                mk(`${name}.cover.png`, cover, 'Ảnh bìa'),
            ]);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            urls.forEach(u => setTimeout(() => URL.revokeObjectURL(u), 60_000));
            abort.current = null;
            setStatus('');
        }
    };

    return (
        <div className="space-y-2 text-xs text-ink-2">
            <p>
                Dựng ngay trong trình duyệt này, không cần GitHub. <b>Thử nghiệm</b>: dùng Chrome hoặc Edge bản mới trên máy tính, giữ tab mở và đừng chuyển tab khi đang dựng. Chậm hơn máy dựng. Giọng
                bạn thu chỉ được lọc ồn nhẹ (bỏ ù thấp, hạ tiếng xì giữa các câu); &quot;Để máy dựng&quot; lọc kỹ hơn.
            </p>
            {pieces > 0 && (
                <label className="block font-bold">
                    File giọng (m4a, mp3, wav…)
                    <input
                        type="file"
                        accept="audio/*,.m4a"
                        onChange={e => setFile(e.target.files?.[0] ?? null)}
                        className="mt-1 block w-full text-xs file:mr-2 file:rounded-lg file:border-2 file:border-ink file:bg-surface file:px-2.5 file:py-1 file:font-bold"
                    />
                </label>
            )}
            {pieces > 0 && (
                <label className="flex items-center gap-1.5 font-bold">
                    <input type="checkbox" checked={clean} onChange={e => setClean(e.target.checked)} disabled={busy} className="accent-ink" /> Lọc ồn nhẹ giọng thu
                </label>
            )}
            <div className="flex gap-2">
                <select value={size} onChange={e => setSize(e.target.value as Size)} className={`${inputCls} h-9 text-sm`} aria-label="Khung" disabled={busy}>
                    {SIZES.map(([v, label]) => (
                        <option key={v} value={v}>
                            {label}
                        </option>
                    ))}
                </select>
                <Button size="sm" variant="primary" onClick={() => void run()} disabled={busy}>
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Monitor className="w-4 h-4" />} Dựng trên máy này
                </Button>
                {busy && (
                    <Button size="sm" onClick={() => abort.current?.abort()}>
                        <X className="w-4 h-4" /> Huỷ
                    </Button>
                )}
            </div>
            {status && <p className="font-bold text-ink">{status}</p>}
            <ErrorLine text={error} />
            {warnings.map((w, i) => (
                <p key={i} className="rounded-lg border-2 border-ink bg-peach px-2.5 py-1.5">
                    {w}
                </p>
            ))}
            {outs.length > 0 && (
                <ul className="space-y-1">
                    {outs.map(o => (
                        <li key={o.name}>
                            <a href={o.url} download={o.name} className="inline-flex items-center gap-1.5 font-bold underline">
                                <Download className="w-3.5 h-3.5" /> {o.label}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
