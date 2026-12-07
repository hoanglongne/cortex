#!/usr/bin/env node
/**
 * Render a spec.json (format lexica-video/2) to MP4, or one frame to PNG.
 *
 *   node render.mjs spec.json out.mp4 [--assets dir]
 *   node render.mjs spec.json frame.png --still 3.5 [--assets dir]
 *   node render.mjs spec.json cover.png --cover [--assets dir]      (cover image)
 *
 * --assets: folder holding the files the spec names (audio, video); defaults to the
 * spec's folder. Chrome: $REMOTION_CHROME, else the Playwright headless shell if
 * present, else Remotion downloads its own.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const here = dirname(fileURLToPath(import.meta.url));
const CHROMES = [process.env.REMOTION_CHROME, '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'];

const bundles = new Map(); // one bundle per assets folder, reused within a process

export async function render({ specPath, spec: given, out, assets, still, cover = false, quiet = false, scale = 1 }) {
    const spec = given ?? JSON.parse(readFileSync(specPath, 'utf8'));
    const publicDir = resolve(assets ?? dirname(specPath));
    if (!bundles.has(publicDir)) bundles.set(publicDir, bundle({ entryPoint: resolve(here, 'src/index.ts'), publicDir }));
    const serveUrl = await bundles.get(publicDir);
    const browserExecutable = CHROMES.find(p => p && existsSync(p)) ?? null;
    const inputProps = { spec };
    const logLevel = 'error';
    const composition = await selectComposition({ serveUrl, id: cover ? 'Cover' : 'Video', inputProps, browserExecutable, logLevel });
    const t0 = Date.now();
    if (cover) {
        await renderStill({ serveUrl, composition, inputProps, output: out, frame: 0, browserExecutable, logLevel, scale });
    } else if (still !== undefined) {
        await renderStill({ serveUrl, composition, inputProps, output: out, frame: Math.min(composition.durationInFrames - 1, Math.round(still * composition.fps)), browserExecutable, logLevel, scale });
    } else {
        let last = -1;
        // quality "nhe": 720 on the short side (the layout scales with it), a smaller file
        const mediaScale = spec.quality === 'nhe' ? 2 / 3 : 1;
        await renderMedia({
            serveUrl,
            composition,
            inputProps,
            codec: 'h264',
            crf: 20,
            scale: mediaScale,
            pixelFormat: 'yuv420p',
            audioCodec: 'aac',
            outputLocation: out,
            browserExecutable,
            logLevel,
            onProgress: ({ progress }) => {
                const pct = Math.floor(progress * 10) * 10;
                if (!quiet && pct !== last) process.stdout.write(`  ${pct}%`), (last = pct);
            },
        });
        if (!quiet) process.stdout.write('\n');
    }
    return { seconds: (Date.now() - t0) / 1000, width: composition.width, height: composition.height, frames: composition.durationInFrames };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const args = process.argv.slice(2);
    const opt = name => {
        const i = args.indexOf(name);
        if (i < 0) return undefined;
        const v = args[i + 1];
        args.splice(i, 2);
        return v;
    };
    const assets = opt('--assets');
    const still = opt('--still');
    const cover = args.includes('--cover');
    if (cover) args.splice(args.indexOf('--cover'), 1);
    const [specPath, out] = args;
    if (!specPath || !out) {
        console.error('Cách dùng: node render.mjs spec.json out.mp4 [--assets thu-muc] [--still giây | --cover]');
        process.exit(2);
    }
    render({ specPath, out, assets, cover, still: still === undefined ? undefined : Number(still) })
        .then(r => console.log(`✓ ${out} (${r.width}×${r.height}, dựng ${r.seconds.toFixed(1)} giây)`))
        .catch(e => {
            console.error(`✗ ${e.message.split('\n').slice(0, 8).join('\n')}`);
            process.exit(1);
        });
}
