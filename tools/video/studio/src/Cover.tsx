import { AbsoluteFill } from 'remotion';
import { useLayout } from './layout';
import type { Spec } from './spec';
import { useFont } from './fonts';
import { edge, makeTheme, shadowOf, ThemeProvider } from './theme';
import { Watermark } from './ui/Watermark';

/**
 * The cover image (thumbnail): the tag, a big title and an optional line under it.
 * Rendered as one still by render.mjs --cover. Text from spec.cover, else the title.
 */
export function Cover({ spec }: { spec: Spec }) {
    useFont(spec.font);
    const C = makeTheme(spec);
    return (
        <ThemeProvider value={C}>
            {spec.coverLayout === 'chu-lon' ? <BigTitle spec={spec} /> : <Blocks spec={spec} />}
            {spec.watermark && <Watermark mark={spec.watermark} />}
        </ThemeProvider>
    );
}

/** Words of a title, with the one to stress: the one in *stars*, else the longest */
function stress(title: string): { words: string[]; at: number } {
    const words = title.split(/\s+/).filter(Boolean);
    const star = words.findIndex(w => /^\*.+\*[.,!?]*$/.test(w));
    const clean = words.map(w => w.replace(/\*/g, ''));
    if (star >= 0) return { words: clean, at: star };
    let at = 0;
    clean.forEach((w, i) => {
        if (w.length > clean[at].length) at = i;
    });
    return { words: clean, at };
}

/** The cover with a huge title: it fills most of the frame and one word is lit in the accent colour. */
function BigTitle({ spec }: { spec: Spec }) {
    const C = makeTheme(spec);
    const { px, kind } = useLayout();
    const { words, at } = stress(spec.cover?.title ?? spec.title);
    const total = words.join(' ').length;
    const size = kind === 'landscape' ? (total > 40 ? 120 : 170) : total > 40 ? 140 : total > 24 ? 190 : 240;
    return (
        <AbsoluteFill style={{ background: C.bg, fontFamily: C.font, color: C.fg, alignItems: 'center', justifyContent: 'center', padding: px(kind === 'landscape' ? 120 : 80) }}>
            {spec.tag && (
                <div
                    style={{
                        position: 'absolute',
                        top: px(kind === 'landscape' ? 60 : 200),
                        background: C.lime,
                        color: C.ink,
                        border: edge(C, px, 6),
                        borderRadius: px(48),
                        boxShadow: shadowOf(C, px, 6),
                        padding: `${px(10)}px ${px(40)}px`,
                        fontSize: px(48),
                        fontWeight: 800,
                    }}
                >
                    {spec.tag}
                </div>
            )}
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: `0 ${px(size * 0.22)}px`,
                    justifyContent: 'center',
                    textAlign: 'center',
                    fontSize: px(size),
                    lineHeight: 1.08,
                    fontWeight: 800,
                    letterSpacing: -px(size * 0.03),
                }}
            >
                {words.map((w, i) => (
                    <span key={i} style={i === at ? { background: C.lime, color: C.ink, borderRadius: px(size * 0.16), padding: `0 ${px(size * 0.14)}px` } : undefined}>
                        {w}
                    </span>
                ))}
            </div>
            {spec.cover?.sub && <div style={{ position: 'absolute', bottom: px(kind === 'landscape' ? 60 : 220), fontSize: px(52), fontWeight: 700, color: C.fgMuted }}>{spec.cover.sub}</div>}
        </AbsoluteFill>
    );
}

/** The default cover: two tilted colour blocks behind the title card. */
function Blocks({ spec }: { spec: Spec }) {
    const C = makeTheme(spec);
    const { px, kind, width } = useLayout();
    const title = spec.cover?.title ?? spec.title;
    const sub = spec.cover?.sub;
    const long = title.length > 40;
    const size = kind === 'landscape' ? (long ? 96 : 120) : long ? 104 : 132;
    return (
        <AbsoluteFill
            style={{
                background: C.bg,
                fontFamily: C.font,
                color: C.fg,
                alignItems: 'center',
                justifyContent: 'center',
                padding: px(kind === 'landscape' ? 140 : 90),
            }}
        >
            {/* Two colour blocks behind the text, slightly turned, for some life */}
            <div
                style={{
                    position: 'absolute',
                    width: width * 0.55,
                    height: px(380),
                    background: C.pink,
                    border: edge(C, px, 6),
                    borderRadius: px(48),
                    transform: 'rotate(-6deg)',
                    top: px(kind === 'portrait' ? 520 : 140),
                    left: -px(60),
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    width: width * 0.45,
                    height: px(300),
                    background: C.sky,
                    border: edge(C, px, 6),
                    borderRadius: px(48),
                    transform: 'rotate(5deg)',
                    bottom: px(kind === 'portrait' ? 420 : 110),
                    right: -px(50),
                }}
            />
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: px(40),
                    textAlign: 'center',
                }}
            >
                {spec.tag && (
                    <div
                        style={{
                            background: C.lime,
                            color: C.ink,
                            border: edge(C, px, 6),
                            borderRadius: px(48),
                            boxShadow: shadowOf(C, px, 6),
                            padding: `${px(10)}px ${px(40)}px`,
                            fontSize: px(52),
                            fontWeight: 800,
                        }}
                    >
                        {spec.tag}
                    </div>
                )}
                <div
                    style={{
                        background: C.surface,
                        color: C.ink,
                        border: edge(C, px, 7),
                        borderRadius: px(44),
                        boxShadow: shadowOf(C, px, 12),
                        padding: `${px(40)}px ${px(52)}px`,
                        fontSize: px(size),
                        lineHeight: 1.06,
                        fontWeight: 800,
                        letterSpacing: -px(3),
                        maxWidth: kind === 'landscape' ? px(1500) : px(940),
                    }}
                >
                    {title}
                </div>
                {sub && (
                    <div
                        style={{
                            fontSize: px(58),
                            fontWeight: 700,
                            background: C.lime,
                            border: edge(C, px, 6),
                            borderRadius: px(26),
                            padding: `${px(12)}px ${px(30)}px`,
                            maxWidth: px(900),
                        }}
                    >
                        {sub}
                    </div>
                )}
            </div>
        </AbsoluteFill>
    );
}
