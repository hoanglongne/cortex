import type { CSSProperties } from 'react';
import { AbsoluteFill } from 'remotion';
import { useTime, VariantProvider } from './anim';
import { SCENES } from './scenes';
import { ALT } from './scenes/alt';
import type { Scene, Spec } from './spec';
import { makeTheme, ThemeProvider, useTheme } from './theme';
import { itemTimes } from './timing';
import { Sticker } from './ui/Sticker';

/** A small deterministic hash, so a video always gets the same variants */
const hash = (s: string) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
};

/**
 * One scene on its layer: its own look (DÁNG:), the layout variant, the slow drift and the nudge on each item,
 * then the sticker. With none of those asked for, it is the scene and nothing more.
 */
export function SceneLayer({ scene, index, spec, style }: { scene: Scene; index: number; spec: Spec; style: CSSProperties }) {
    const base = useTheme();
    const t = useTime();
    const look = scene.look ?? [];
    // The look of one scene: a dark one reads its own theme, an accent one sits on the accent colour
    const dark = look.includes('toi');
    const theme = dark ? makeTheme({ ...spec, theme: 'toi' }) : base;
    const bg = dark ? theme.bg : look.includes('nen-nhan') ? base.lime : null;
    const asked = look.includes('that') ? 3 : look.includes('tran') ? 4 : 0;
    // `da-dang`: each scene takes one of the drawings its kind has (the original, the app one, the one without boxes), turn by turn
    const own = [0, ...[3, 4].filter(v => ALT[v]?.[scene.type])];
    const variant = asked || (look.includes('chip') ? 1 : look.includes('xep') ? 2 : spec.variety === 'tu-dong' ? hash(`${spec.title}/${index}`) % 3 : spec.variety === 'da-dang' ? own[(hash(spec.title) + index) % own.length] : 0);
    const Comp = (variant >= 3 && ALT[variant]?.[scene.type]) || SCENES[scene.type];

    // Camera: drift over the whole scene, a small nudge as each item arrives (lively motions), a bigger or tilted frame by look
    const transforms: string[] = [];
    if (spec.drift) {
        const k = Math.min(1, Math.max(0, (t - scene.start) / Math.max(0.1, scene.end - scene.start)));
        const dir = index % 2 ? -1 : 1;
        transforms.push(`translate(${dir * 12 * k}px, ${-6 * k * dir}px) scale(${1 + 0.03 * k})`);
    }
    if (spec.motion === 'vui' || spec.motion === 'manh') {
        const bump = itemTimes(scene).reduce((m, at) => (t >= at && t < at + 0.25 ? Math.max(m, 0.015 * Math.sin((Math.PI * (t - at)) / 0.25)) : m), 0);
        if (bump > 0) transforms.push(`scale(${1 + bump})`);
    }
    if (look.includes('to')) transforms.push('scale(1.12)');
    if (look.includes('nghieng')) transforms.push('rotate(-2deg)');
    const inner = transforms.length ? { transform: transforms.join(' ') } : undefined;

    const content = (
        <>
            {Comp ? <Comp scene={scene} /> : <Missing type={scene.type} />}
            {scene.sticker && <Sticker text={scene.sticker} start={scene.start} />}
        </>
    );
    return (
        <AbsoluteFill style={style}>
            <ThemeProvider value={theme}>
                <VariantProvider value={variant}>
                    {bg && <AbsoluteFill style={{ background: bg }} />}
                    {inner ? <AbsoluteFill style={inner}>{content}</AbsoluteFill> : content}
                </VariantProvider>
            </ThemeProvider>
        </AbsoluteFill>
    );
}

function Missing({ type }: { type: string }) {
    const C = useTheme();
    return <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontSize: 60, color: C.danger }}>Chưa có cảnh kiểu &quot;{type}&quot;</AbsoluteFill>;
}
