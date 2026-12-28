/**
 * Makes the clips of the listening scenes (apps/lexica/app/data/listenScenes.ts) with Kokoro and
 * writes them into the app: public/listen/<id>.mp3, plus listenClips.json with each clip's text,
 * length and waveform. Needs ffmpeg. Only lines whose text changed are made again.
 *
 *   npm run scenes -- [--all]     # --all: make every clip again (after changing voices or effects)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroTTS } from 'kokoro-js';
import { clipLines, type ClipSound, type VoiceId } from '../../apps/lexica/app/data/listenScenes';

type KokoroVoice = NonNullable<Parameters<KokoroTTS['generate']>[1]>['voice'];
interface ClipInfo { text: string; seconds: number; wave: number[] }

const VOICE: Record<VoiceId, KokoroVoice> = {
    mia: 'af_heart', leo: 'am_michael', emma: 'bf_emma', jake: 'am_puck',
    c1: 'af_bella', c2: 'bm_george', c3: 'am_fenrir', c4: 'bf_isabella',
    pa1: 'af_sarah', pa2: 'bm_george',
};
const BARS = 32;
const OUT = fileURLToPath(new URL('../../apps/lexica/public/listen/', import.meta.url));
const INFO = fileURLToPath(new URL('../../apps/lexica/app/data/listenClips.json', import.meta.url));

const ffmpeg = (args: string[]) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { maxBuffer: 1 << 28 });
const LEVEL = 'aresample=24000,loudnorm=I=-17:TP=-2,aresample=24000,aformat=channel_layouts=mono';
const noise = (color: string, amp: number, seed: number) => ['-f', 'lavfi', '-i', `anoisesrc=c=${color}:a=${amp}:seed=${seed}:r=24000`];

/** The room: clean for a voice message, a low murmur in the café, a chime and an echo at the airport. */
function filters(sound: ClipSound): { extra: string[]; graph: string } {
    if (sound === 'cafe') {
        return {
            extra: [...noise('brown', 0.5, 3), ...noise('pink', 0.25, 9)],
            graph: `[0]${LEVEL},adelay=350,apad=pad_dur=0.4[v];[1]bandpass=f=420:w=500,tremolo=f=3.1:d=0.6,volume=0.30[b];[2]bandpass=f=1500:w=900,tremolo=f=5.3:d=0.8,volume=0.05[p];[v][b][p]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.9[x]`,
        };
    }
    if (sound === 'airport') {
        const chime = "aevalsrc='0.32*exp(-3*t)*sin(2*PI*659*t)+gte(t,0.45)*0.32*exp(-3*(t-0.45))*sin(2*PI*523*(t-0.45))':d=1.3:s=24000";
        return {
            extra: ['-f', 'lavfi', '-i', chime],
            graph: `[0]${LEVEL},highpass=f=250,lowpass=f=4500[v];[1]aformat=channel_layouts=mono[c];[c][v]concat=n=2:v=0:a=1,aecho=0.8:0.6:70|140:0.22|0.12,apad=pad_dur=0.4,alimiter=limit=0.9[x]`,
        };
    }
    return { extra: [], graph: `[0]${LEVEL},adelay=80,apad=pad_dur=0.15[x]` };
}

function measure(file: string): { seconds: number; wave: number[] } {
    const raw = ffmpeg(['-i', file, '-ac', '1', '-ar', '8000', '-f', 's16le', '-']);
    const n = Math.floor(raw.length / 2);
    const peaks = Array.from({ length: BARS }, (_, i) => {
        let max = 0;
        for (let k = Math.floor((i * n) / BARS); k < Math.floor(((i + 1) * n) / BARS); k++) max = Math.max(max, Math.abs(raw.readInt16LE(k * 2)));
        return max;
    });
    const top = Math.max(1, ...peaks);
    return { seconds: Math.round((n / 8000) * 10) / 10, wave: peaks.map((p) => Math.round((p / top) * 100)) };
}

async function main() {
    const all = process.argv.includes('--all');
    mkdirSync(OUT, { recursive: true });
    const old: Record<string, ClipInfo> = existsSync(INFO) ? JSON.parse(readFileSync(INFO, 'utf8')) : {};
    const lines = clipLines();
    const todo = lines.filter((l) => all || old[l.id]?.text !== l.text || !existsSync(join(OUT, `${l.id}.mp3`)));
    console.log(`${lines.length} lines, ${todo.length} to make`);
    const made: Record<string, ClipInfo> = {};
    if (todo.length > 0) {
        const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
        const tmp = mkdtempSync(join(tmpdir(), 'scenes-'));
        for (const [i, l] of todo.entries()) {
            const wav = join(tmp, 'a.wav');
            const audio = await tts.generate(l.text, { voice: VOICE[l.voice], speed: l.sound === 'airport' ? 0.95 : 1 });
            writeFileSync(wav, Buffer.from(await audio.toBlob().arrayBuffer()));
            const { extra, graph } = filters(l.sound);
            const mp3 = join(OUT, `${l.id}.mp3`);
            ffmpeg(['-i', wav, ...extra, '-filter_complex', graph, '-map', '[x]', '-ac', '1', '-ar', '24000', '-b:a', '40k', mp3]);
            made[l.id] = { text: l.text, ...measure(mp3) };
            if ((i + 1) % 20 === 0) console.log(`  ${i + 1}/${todo.length}`);
        }
        rmSync(tmp, { recursive: true });
    }
    const keep = new Set(lines.map((l) => `${l.id}.mp3`));
    for (const f of readdirSync(OUT)) if (f.endsWith('.mp3') && !keep.has(f)) rmSync(join(OUT, f));
    const info = Object.fromEntries(lines.map((l) => [l.id, made[l.id] ?? old[l.id]]));
    writeFileSync(INFO, `{\n${Object.entries(info).map(([id, c]) => `  ${JSON.stringify(id)}: ${JSON.stringify(c)}`).join(',\n')}\n}\n`);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
