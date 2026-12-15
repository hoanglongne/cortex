import type { ReactNode } from 'react';

/** Small hand-drawn marks, single colour. Each fits a 100×100 box. */
export const SHAPES: Record<string, (c: { stroke: string; fill: string; w: number }) => ReactNode> = {
    star: ({ stroke, fill, w }) => <path d="M50 6 L60 40 L94 50 L60 60 L50 94 L40 60 L6 50 L40 40 Z" fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" />,
    squiggle: ({ stroke, w }) => <path d="M6 60 C 18 20, 30 20, 40 55 S 62 90, 74 50 S 90 30, 96 44" fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" />,
    arrow: ({ stroke, w }) => <path d="M10 80 C 20 30, 60 20, 86 34 M86 34 L68 22 M86 34 L72 52" fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />,
    ring: ({ stroke, w }) => <path d="M52 10 C 84 8, 96 40, 88 66 C 78 92, 34 96, 16 70 C 2 48, 16 16, 50 14" fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" />,
    plus: ({ stroke, w }) => <path d="M50 14 L50 86 M14 50 L86 50" fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" />,
};
export const SHAPE_NAMES = Object.keys(SHAPES);
