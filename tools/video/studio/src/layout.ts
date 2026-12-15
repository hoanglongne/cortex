import { createContext, useContext } from 'react';
import { useVideoConfig } from 'remotion';

/** True when scenes sit over filmed video: content moves up and shrinks, the face stays visible. */
export const OnVideo = createContext(false);

/** Option `fill: day`: in portrait the stage is taller and the content of text scenes grows to fill it (see Stage). */
export const FillCtx = createContext(false);
/** How tall content may grow to, as a share of the stage, and the most it may be enlarged */
export const FILL_TARGET = 0.9;
export const FILL_MAX = 1.5;

/**
 * Regions of the frame. Sizes scale with the shorter side (u), so one design fits
 * 9:16, 16:9 and 1:1. Portrait keeps clear of the platform buttons on the right and
 * the caption area at the bottom (TikTok, Reels, Shorts).
 */
export function useLayout() {
    const { width, height } = useVideoConfig();
    const onVideo = useContext(OnVideo);
    const fill = useContext(FillCtx);
    const u = Math.min(width, height) / 1080;
    const kind = height > width * 1.2 ? 'portrait' : width > height * 1.2 ? 'landscape' : 'square';
    const regions = {
        portrait: { tagTop: 230, stage: { top: 400, bottom: 1250, side: 80 }, captionsTop: 1330, labelTop: 1740 },
        landscape: { tagTop: 50, stage: { top: 200, bottom: 770, side: 260 }, captionsTop: 815, labelTop: 1025 },
        square: { tagTop: 50, stage: { top: 195, bottom: 730, side: 80 }, captionsTop: 775, labelTop: 1020 },
    }[kind];
    // A taller stage in portrait: starts a bit higher and the captions move down by the same room. Still inside the platform safe zones.
    if (fill && kind === 'portrait' && !onVideo) Object.assign(regions, { stage: { top: 340, bottom: 1300, side: 70 }, captionsTop: 1380 });
    if (onVideo) regions.stage = kind === 'portrait' ? { top: 200, bottom: 720, side: 90 } : { top: 60, bottom: 480, side: 300 };
    const s = regions.stage;
    return {
        width,
        height,
        u,
        kind,
        onVideo,
        fill: fill && kind === 'portrait' && !onVideo,
        px: (n: number) => n * u,
        /** Width of a block: normally capped at n design pixels, in fill mode it follows the (scaled) stage */
        fw: (n: number): number | string => (fill && kind === 'portrait' && !onVideo ? '100%' : Math.min(width - 2 * s.side * u, n * u)),
        tagTop: regions.tagTop * u,
        stage: { top: s.top * u, height: (s.bottom - s.top) * u, left: s.side * u, width: width - 2 * s.side * u },
        captionsTop: regions.captionsTop * u,
        labelTop: regions.labelTop * u,
    };
}
