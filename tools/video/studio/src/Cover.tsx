import { AbsoluteFill } from 'remotion';
import { useLayout } from './layout';
import type { Spec } from './spec';
import { useFont } from './fonts';
import { edge, makeTheme, shadowOf } from './theme';

/**
 * The cover image (thumbnail): the tag, a big title and an optional line under it.
 * Rendered as one still by render.mjs --cover. Text from spec.cover, else the title.
 */
export function Cover({ spec }: { spec: Spec }) {
    useFont(spec.font);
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
