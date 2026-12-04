import { createContext, useContext } from 'react';
import { useVideoConfig } from 'remotion';

/** True when scenes sit over filmed video: content moves up and shrinks, the face stays visible. */
export const OnVideo = createContext(false);

/**
 * Regions of the frame. Sizes scale with the shorter side (u), so one design fits
 * 9:16, 16:9 and 1:1. Portrait keeps clear of the platform buttons on the right and
 * the caption area at the bottom (TikTok, Reels, Shorts).
 */
export function useLayout() {
    const { width, height } = useVideoConfig();
    const onVideo = useContext(OnVideo);
    const u = Math.min(width, height) / 1080;
    const kind = height > width * 1.2 ? 'portrait' : width > height * 1.2 ? 'landscape' : 'square';
    const regions = {
        portrait: { tagTop: 170, stage: { top: 330, bottom: 1170, side: 80 }, captionsTop: 1230, labelTop: 1720 },
        landscape: { tagTop: 50, stage: { top: 200, bottom: 770, side: 260 }, captionsTop: 815, labelTop: 1025 },
        square: { tagTop: 50, stage: { top: 195, bottom: 730, side: 80 }, captionsTop: 775, labelTop: 1020 },
    }[kind];
    if (onVideo) regions.stage = kind === 'portrait' ? { top: 200, bottom: 720, side: 90 } : { top: 60, bottom: 480, side: 300 };
    const s = regions.stage;
    return {
        width,
        height,
        u,
        kind,
        onVideo,
        px: (n: number) => n * u,
        tagTop: regions.tagTop * u,
        stage: { top: s.top * u, height: (s.bottom - s.top) * u, left: s.side * u, width: width - 2 * s.side * u },
        captionsTop: regions.captionsTop * u,
        labelTop: regions.labelTop * u,
    };
}
