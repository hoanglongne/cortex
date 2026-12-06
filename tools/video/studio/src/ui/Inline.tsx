import type { ReactNode } from 'react';
import { useTime } from '../anim';
import { parseInline } from '../inline';
import { useLayout } from '../layout';
import { useTheme } from '../theme';
import { Struck } from './Stage';

const ramp = (t: number, from: number, dur: number) => Math.min(1, Math.max(0, (t - from) / dur));

/**
 * Text with its marks drawn: *highlighter*, _underline_, ~crossed out~. `from` is when the line has appeared;
 * the highlighter sweeps in 0.3 s later over 0.4 s. Text without marks comes out as it went in.
 */
export function Inline({ text, from = 0 }: { text: string; from?: number }): ReactNode {
    const C = useTheme();
    const t = useTime();
    const { px } = useLayout();
    const pieces = parseInline(text);
    if (pieces.every(p => !p.mark)) return text;
    return (
        <>
            {pieces.map((p, i) => {
                if (p.mark === 'hl') {
                    const k = ramp(t, from + 0.3, 0.4);
                    // A hard-stop gradient sized to the sweep: it follows wrapped lines and the browser build draws it too
                    return (
                        <span
                            key={i}
                            style={{
                                color: C.ink,
                                background: `linear-gradient(${C.lime}, ${C.lime}) no-repeat left center`,
                                backgroundSize: `${k * 100}% 100%`,
                                borderRadius: px(8),
                                padding: `0 ${px(8)}px`,
                                boxDecorationBreak: 'clone',
                                WebkitBoxDecorationBreak: 'clone',
                            }}
                        >
                            {p.text}
                        </span>
                    );
                }
                if (p.mark === 'ul') {
                    const alpha = Math.round(ramp(t, from + 0.3, 0.4) * 255)
                        .toString(16)
                        .padStart(2, '0');
                    return (
                        <span key={i} style={{ textDecorationLine: 'underline', textDecorationColor: `${C.ok}${alpha}`, textDecorationThickness: px(7), textUnderlineOffset: px(8) }}>
                            {p.text}
                        </span>
                    );
                }
                if (p.mark === 'del')
                    return (
                        <Struck key={i} at={from + 0.3}>
                            {p.text}
                        </Struck>
                    );
                return <span key={i}>{p.text}</span>;
            })}
        </>
    );
}
