import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { render } from '../render.mjs';

const sample = JSON.parse(readFileSync(new URL('../samples/cau-chem.json', import.meta.url), 'utf8'));
const dir = mkdtempSync(join(tmpdir(), 'lexvid-'));

/** Width, height and how many distinct colours a PNG has (rough "is something drawn" check). */
function png(path) {
    const b = readFileSync(path);
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), bytes: b.length };
}

for (const size of ['9:16', '16:9', '1:1']) {
    test(`renders a frame at ${size}`, { timeout: 120_000 }, async () => {
        const out = join(dir, `${size.replace(':', 'x')}.png`);
        await render({ spec: { ...sample, size }, out, assets: dir, still: 5, quiet: true });
        const p = png(out);
        const want = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080] }[size];
        assert.deepEqual([p.width, p.height], want);
        assert.ok(p.bytes > 20_000, 'frame looks empty');
    });
}

test('an SVG illustration is drawn in, recoloured', { timeout: 120_000 }, async () => {
    const spec = JSON.parse(readFileSync(new URL('../samples/minh-hoa.json', import.meta.url), 'utf8'));
    const samples = new URL('../samples', import.meta.url).pathname;
    const out = join(dir, 'minh-hoa.png');
    await render({ spec, out, assets: samples, still: 3, quiet: true });
    assert.ok(png(out).bytes > 20_000);
    await assert.rejects(render({ spec: { ...spec, scenes: [{ ...spec.scenes[0], svg: 'khong-co.svg' }] }, out, assets: samples, still: 1, quiet: true }));
});

test('a broken spec stops with the reason', { timeout: 120_000 }, async () => {
    await assert.rejects(render({ spec: { ...sample, duration: 1 }, out: join(dir, 'x.png'), assets: dir, still: 0, quiet: true }), /kết thúc sau khi video hết/);
});

// Every look draws a frame: something is on screen and the render raises no error. Pixels are not compared (system fonts differ), only checked by eye with scripts/snap.mjs.
const LOOKS = [
    { theme: 'toi', shape: 'mem', backdrop: 'cham', font: 'lexend', transition: 'quet', motion: 'manh', decor: 'nhieu', sceneStyle: 'dep' },
    { theme: 'pastel', shape: 'vuong', backdrop: 'vet-mau', font: 'nunito', captionLook: 'karaoke', counter: true, watermark: { kind: 'chu', text: 'Lexica', pos: 'tren-phai', opacity: 0.8 } },
    { theme: 'tuong-phan', shape: 'vien', backdrop: 'luoi', font: 'mono', progressStyle: 'cham', drift: true, variety: 'tu-dong' },
    { theme: 'so-tay', accent: 'do', backdrop: 'hat', captionLook: 'bong-bong', captionPos: 'tren' },
];
for (const [i, look] of LOOKS.entries()) {
    test(`renders a frame in look ${i + 1} (${look.theme})`, { timeout: 120_000 }, async () => {
        const out = join(dir, `look-${i}.png`);
        await render({ spec: { ...sample, ...look }, out, assets: dir, still: 5, quiet: true });
        assert.ok(png(out).bytes > 20_000, 'frame looks empty');
    });
}
