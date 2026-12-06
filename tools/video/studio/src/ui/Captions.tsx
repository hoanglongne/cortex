import { useMemo } from 'react';
import { edge, useTheme } from '../theme';
import { useLayout } from '../layout';
import { useTime } from '../anim';
import type { Spec } from '../spec';
import { pagesOf } from '../words';

/**
 * What is being said now. style "word": short pages, the word being said lights up
 * (TikTok style; word times are estimated from each line's time). style "line": the whole line.
 * English lines sit on lime, like the dashboard's teleprompter.
 */
export function Captions({ captions, onVideo, style = 'word' }: { captions: Spec['captions']; onVideo: boolean; style?: 'word' | 'line' }) {
    const C = useTheme();
    const t = useTime();
    const { px, captionsTop, width, kind } = useLayout();
    const pages = useMemo(() => (style === 'word' ? pagesOf(captions) : []), [captions, style]);
    const ms = t * 1000;

    let lang: 'vi' | 'en';
    let body: React.ReactNode;
    if (style === 'word') {
        const page = pages.find(p => ms >= p.startMs && ms < p.startMs + p.durationMs);
        if (!page) return null;
        lang = page.lang;
        const en = lang === 'en';
        body = page.tokens.map((tok, i) => {
            const on = ms >= tok.fromMs && ms < tok.toMs;
            const said = ms >= tok.fromMs;
            const space = tok.text.startsWith(' ');
            return (
                <span key={i}>
                    {space ? ' ' : ''}
                    <span
                        style={{
                            display: 'inline-block',
                            // The box stays clear of the neighbouring words: the space between them is wider than its padding
                            padding: `0 ${px(7)}px`,
                            borderRadius: px(10),
                            background: on ? (en ? C.ink : C.lime) : 'transparent',
                            color: on && en ? C.lime : C.ink,
                            opacity: said || en ? 1 : 0.55,
                        }}
                    >
                        {tok.text.trim()}
                    </span>
                </span>
            );
        });
    } else {
        const cue = captions.find(c => t >= c.start && t < c.end);
        if (!cue) return null;
        lang = cue.lang;
        body = cue.text;
    }
    const en = lang === 'en';
    const boxed = en || onVideo;
    return (
        <div
            style={{
                position: 'absolute',
                top: captionsTop,
                left: 0,
                width,
                display: 'flex',
                justifyContent: 'center',
            }}
        >
            <div
                style={{
                    maxWidth: px(kind === 'landscape' ? 1400 : 860),
                    padding: boxed ? `${px(14)}px ${px(26)}px` : 0,
                    background: en ? C.lime : boxed ? C.surface : 'transparent',
                    border: boxed ? edge(C, px, 5) : 'none',
                    borderRadius: px(26),
                    fontSize: px(kind === 'portrait' ? 46 : 44),
                    lineHeight: 1.3,
                    fontWeight: 700,
                    textAlign: 'center',
                    color: boxed ? C.ink : C.fg,
                }}
            >
                {body}
            </div>
        </div>
    );
}
