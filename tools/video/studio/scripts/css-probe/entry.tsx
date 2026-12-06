import { createRoot } from 'react-dom/client';
import { renderStillOnWeb } from '@remotion/web-renderer';
import '../../src/fonts';
import { Cell, CELL, CELLS, COLS, Probe } from './probe';

const width = COLS * CELL;
const height = Math.ceil(CELLS.length / COLS) * CELL;

/** The same grid drawn by the browser itself (what Remotion's Chromium renderer shows) */
export function mountReference(el: HTMLElement) {
    createRoot(el).render(<Probe />);
    return { width, height };
}

/** One cell drawn by @remotion/web-renderer (what "Dựng trên máy này" shows): a PNG, or the error it threw */
export async function renderCellWeb(i: number): Promise<{ png?: string; error?: string }> {
    const c = CELLS[i];
    const One = () => <Cell c={c} />;
    try {
        const r = await renderStillOnWeb({ composition: { id: 'One', component: One, width: CELL, height: CELL, fps: 30, durationInFrames: 1 }, inputProps: {}, frame: 0, licenseKey: 'free-license' });
        const buf = new Uint8Array(await (await r.blob({ format: 'png' })).arrayBuffer());
        let s = '';
        for (const x of buf) s += String.fromCharCode(x);
        return { png: btoa(s) };
    } catch (e) {
        return { error: e instanceof Error ? e.message : String(e) };
    }
}
export const cellIds = CELLS.map(c => c.id);
export const geometry = { width, height, cell: CELL, cols: COLS };
