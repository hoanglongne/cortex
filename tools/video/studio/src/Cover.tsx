import { AbsoluteFill } from 'remotion';
import './fonts';
import { useLayout } from './layout';
import type { Spec } from './spec';
import { applyAccent, C, FONT } from './theme';

/**
 * The cover image (thumbnail): the tag, a big title and an optional line under it.
 * Rendered as one still by render.mjs --cover. Text from spec.cover, else the title.
 */
export function Cover({ spec }: { spec: Spec }) {
    applyAccent(spec.accent);
    const { px, kind, width } = useLayout();
    const title = spec.cover?.title ?? spec.title;
    const sub = spec.cover?.sub;
    const long = title.length > 40;
    const size = kind === 'landscape' ? (long ? 96 : 120) : long ? 104 : 132;
    return (
        <AbsoluteFill
            style={{
                background: C.bg,
                fontFamily: FONT,
                color: C.ink,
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
                    border: `${px(6)}px solid ${C.line}`,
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
                    border: `${px(6)}px solid ${C.line}`,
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
                            border: `${px(6)}px solid ${C.line}`,
                            borderRadius: px(48),
                            boxShadow: `${px(6)}px ${px(6)}px 0 ${C.line}`,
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
                        border: `${px(7)}px solid ${C.line}`,
                        borderRadius: px(44),
                        boxShadow: `${px(12)}px ${px(12)}px 0 ${C.line}`,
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
                            border: `${px(6)}px solid ${C.line}`,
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
