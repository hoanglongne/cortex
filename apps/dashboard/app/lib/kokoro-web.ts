/** The English voice in the browser: Kokoro (WASM) from kokoro-js, loaded on first use (~90 MB, cached by the browser). */
const KOKORO = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';

export type Tts = { generate: (text: string, o: { voice: string; speed: number }) => Promise<{ audio: Float32Array; sampling_rate: number }> };

let tts: Promise<Tts> | null = null;
export function loadTts(onStatus?: (s: string) => void): Promise<Tts> {
    tts ??= (async () => {
        onStatus?.('Đang tải giọng đọc tiếng Anh (~90 MB lần đầu, sau đó có sẵn)…');
        const { KokoroTTS } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ KOKORO);
        return (await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm' })) as Tts;
    })();
    tts.catch(() => (tts = null));
    return tts;
}

export const SAMPLE = "Running late, be there in fifteen. Heads up, I'm off tomorrow.";

let ctx: AudioContext | null = null;
let playing: AudioBufferSourceNode | null = null;

/** Say the sample with a voice and play it. Resolves when it has finished (or was stopped). */
export async function playSample(voice: string, speed: number, onStatus?: (s: string) => void): Promise<void> {
    const t = await loadTts(onStatus);
    onStatus?.('Đang tạo giọng…');
    const out = await t.generate(SAMPLE, { voice, speed });
    ctx ??= new AudioContext();
    await ctx.resume();
    stopSample();
    const buf = ctx.createBuffer(1, out.audio.length, out.sampling_rate);
    buf.copyToChannel(new Float32Array(out.audio), 0);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    playing = src;
    onStatus?.('Đang phát…');
    await new Promise<void>(done => {
        src.onended = () => done();
        src.start();
    });
    if (playing === src) playing = null;
}

export function stopSample() {
    try {
        playing?.stop();
    } catch {
        // Already stopped.
    }
    playing = null;
}
