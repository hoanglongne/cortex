import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { edge, type Theme, useTheme } from '../theme';
import { useLayout } from '../layout';
import { useTime } from '../anim';
import type { Spec } from '../spec';
import { pagesOf, type Page } from '../words';

type Look = Spec['captionLook'];
type Token = Page['tokens'][number];

/** Font size (px at the 1080 design size) for each size choice: portrait, then the other shapes */
const SIZES = { nho: [38, 36], vua: [46, 44], lon: [56, 54] } as const;

/**
 * What is being said now. captionStyle "word": short pages, the word being said lights up
 * (TikTok style; word times are estimated from each line's time). "line": the whole line.
 * captionLook picks how it is drawn: khung (default, English on the accent colour), vien-chu (outlined text),
 * karaoke (words fill in), bong-bong (a bubble per word, typed in), toi-gian (small, on a pale strip).
 * In "line" mode karaoke and bong-bong have no words to light, so they draw like khung.
 */
export function Captions({
    captions,
    onVideo,
    style = 'word',
    look = 'khung',
    pos = 'duoi',
    size = 'vua',
    words = 0,
    hasTag = false,
}: {
    captions: Spec['captions'];
    onVideo: boolean;
    style?: 'word' | 'line';
    look?: Look;
    pos?: Spec['captionPos'];
    size?: Spec['captionSize'];
    words?: number;
    hasTag?: boolean;
}) {
    const C = useTheme();
    const t = useTime();
    const { px, captionsTop, tagTop, width, kind } = useLayout();
    const pages = useMemo(() => (style === 'word' ? pagesOf(captions, undefined, words || undefined) : []), [captions, style, words]);
    const ms = t * 1000;

    let lang: 'vi' | 'en';
    let page: Page | null = null;
    let line = '';
    if (style === 'word') {
        page = pages.find(p => ms >= p.startMs && ms < p.startMs + p.durationMs) ?? null;
        if (!page) return null;
        lang = page.lang;
    } else {
        const cue = captions.find(c => t >= c.start && t < c.end);
        if (!cue) return null;
        lang = cue.lang;
        line = cue.text;
    }
    const en = lang === 'en';
    const effective: Look = style === 'line' && (look === 'karaoke' || look === 'bong-bong') ? 'khung' : look;
    const base = SIZES[size][kind === 'portrait' ? 0 : 1] * (effective === 'toi-gian' ? 0.87 : 1);
    // Top edge: under the scene (default), just under it, or at the top of the frame (below the tag when there is one)
    const top = pos === 'tren' ? tagTop + px(hasTag ? 150 : 20) : pos === 'giua' ? captionsTop - px(50) : captionsTop;

    const box = frame(effective, C, px, en, onVideo);
    const body: ReactNode = page ? page.tokens.map((tok, i) => word(effective, tok, ms, en, C, px, i)) : line;
    const bubbles = effective === 'bong-bong' && !!page;
    return (
        <div style={{ position: 'absolute', top, left: 0, width, display: 'flex', justifyContent: 'center' }}>
            <div
                style={{
                    maxWidth: px(kind === 'landscape' ? 1400 : 860),
                    fontSize: px(base),
                    lineHeight: effective === 'bong-bong' ? 1.2 : 1.3,
                    fontWeight: effective === 'toi-gian' ? 600 : effective === 'vien-chu' ? 800 : 700,
                    textAlign: 'center',
                    ...(bubbles ? { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: px(10) } : {}),
                    ...box,
                }}
            >
                {body}
            </div>
        </div>
    );
}

/** The block around the text, for each look */
function frame(look: Look, C: Theme, px: (n: number) => number, en: boolean, onVideo: boolean): CSSProperties {
    if (look === 'vien-chu') {
        const w = px(5);
        const o = '#151515';
        return {
            color: '#FFFFFF',
            // The outline eats into the gap between words
            wordSpacing: px(8),
            textShadow: [
                `${w}px 0 ${o}`,
                `-${w}px 0 ${o}`,
                `0 ${w}px ${o}`,
                `0 -${w}px ${o}`,
                `${w}px ${w}px ${o}`,
                `-${w}px ${w}px ${o}`,
                `${w}px -${w}px ${o}`,
                `-${w}px -${w}px ${o}`,
                `0 ${px(8)}px ${px(10)}px rgba(0,0,0,.35)`,
            ].join(', '),
        };
    }
    if (look === 'toi-gian') {
        return { color: C.ink, background: 'rgba(255,255,255,0.88)', borderRadius: px(18), padding: `${px(10)}px ${px(22)}px` };
    }
    if (look === 'karaoke') return { color: onVideo ? C.surface : C.fg };
    if (look === 'bong-bong') return { color: C.ink };
    // khung
    const boxed = en || onVideo;
    return {
        padding: boxed ? `${px(14)}px ${px(26)}px` : 0,
        background: en ? C.lime : boxed ? C.surface : 'transparent',
        border: boxed ? edge(C, px, 5) : 'none',
        borderRadius: px(26),
        color: boxed ? C.ink : C.fg,
    };
}

/** One word of a page, for each look. Spaces stay wider than any highlight padding, so a lit word never touches its neighbour. */
function word(look: Look, tok: Token, ms: number, en: boolean, C: Theme, px: (n: number) => number, key: number): ReactNode {
    const on = ms >= tok.fromMs && ms < tok.toMs;
    const said = ms >= tok.fromMs;
    const text = tok.text.trim();
    const space = tok.text.startsWith(' ') ? ' ' : '';
    if (look === 'bong-bong') {
        // Typed in: a word exists from the moment it is said
        if (!said) return null;
        return (
            <span key={key} style={{ background: on ? C.lime : C.surface, border: edge(C, px, 4), borderRadius: px(30), padding: `${px(4)}px ${px(18)}px`, color: C.ink }}>
                {text}
            </span>
        );
    }
    let style: CSSProperties;
    if (look === 'vien-chu') {
        style = { color: on ? C.lime : '#FFFFFF' };
    } else if (look === 'karaoke') {
        // The page is dim; words fill in as they are said; the one being said has a highlighter stroke under it
        style = { opacity: said ? 1 : 0.4, background: on ? `linear-gradient(transparent 62%, ${C.lime} 62%)` : 'transparent' };
    } else if (look === 'toi-gian') {
        style = { fontWeight: on ? 800 : 600, opacity: said || en ? 1 : 0.6 };
    } else {
        style = {
            // The box stays clear of the neighbouring words: the space between them is wider than its padding
            padding: `0 ${px(7)}px`,
            borderRadius: px(10),
            background: on ? (en ? C.ink : C.lime) : 'transparent',
            color: on && en ? C.lime : undefined,
            opacity: said || en ? 1 : 0.55,
        };
    }
    return (
        <span key={key}>
            {space}
            <span style={{ display: 'inline-block', padding: `0 ${px(look === 'karaoke' ? 5 : 0)}px`, ...style }}>{text}</span>
        </span>
    );
}
