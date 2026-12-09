import { z } from 'zod';
import { KINDS, MOTIONS, TRANSITIONS } from './transitions.ts';
import { ACCENTS, BACKDROPS, COVER_LAYOUTS, DECORS, QUALITIES, MUSIC_LEVELS, FILLS, LOOKS_OF_SCENE, VARIETIES, FONTS, PROGRESS_STYLES, SCENE_STYLES, SHAPES, THEMES, WATERMARK_POS } from './theme.ts';

const ACCENT_IDS = Object.keys(ACCENTS) as [keyof typeof ACCENTS, ...(keyof typeof ACCENTS)[]];

/**
 * A video is a list of scenes on one timeline, plus captions and sound.
 * tools/video/lexvid (Python) writes this file; times are seconds from the start.
 */
export const SPEC_FORMAT = 'lexica-video/2';

const mark = z.enum(['wrong', 'right']).optional();
const base = { start: z.number().min(0), end: z.number().positive(), beats: z.array(z.number()).optional(), sticker: z.string().max(24).optional(), look: z.array(z.enum(LOOKS_OF_SCENE)).optional(), transition: z.enum(KINDS).optional() };

export const sceneSchema = z.discriminatedUnion('type', [
    z.object({ ...base, type: z.literal('card'), text: z.string() }),
    z.object({ ...base, type: z.literal('title'), title: z.string(), subtitle: z.string().optional() }),
    z.object({
        ...base,
        type: z.literal('chat'),
        header: z.string().optional(),
        messages: z.array(z.object({ text: z.string(), from: z.string().optional(), me: z.boolean().optional(), mark })).min(1),
    }),
    z.object({
        ...base,
        type: z.literal('email'),
        subject: z.string().optional(),
        to: z.string().optional(),
        lines: z.array(z.object({ text: z.string(), mark })).min(1),
    }),
    z.object({ ...base, type: z.literal('dialog'), lines: z.array(z.object({ who: z.string(), text: z.string(), me: z.boolean().optional(), mark })).min(1) }),
    z.object({ ...base, type: z.literal('wrong-right'), wrong: z.string(), right: z.string(), note: z.string().optional() }),
    z.object({ ...base, type: z.literal('list'), title: z.string().optional(), items: z.array(z.string()).min(1) }),
    z.object({
        ...base,
        type: z.literal('phone'),
        video: z.string(),
        videoStart: z.number().min(0).optional(),
        /** CSS size of the recorded screen, for the phone's shape */
        screen: z.object({ width: z.number().positive(), height: z.number().positive() }).optional(),
        title: z.string().optional(),
        steps: z
            .array(z.object({ at: z.number(), label: z.string(), x: z.number().min(0).max(1).optional(), y: z.number().min(0).max(1).optional(), zoom: z.number().min(1).max(3).optional() }))
            .default([]),
    }),
    /** A clip you filmed (mp4, mov, webm): a file in the assets folder, or a blob:/data: URL when built in the browser */
    z.object({ ...base, type: z.literal('clip'), src: z.string(), caption: z.string().optional(), fit: z.enum(['cover', 'contain']).default('cover'), trim: z.number().min(0).optional() }),
    z.object({
        ...base,
        type: z.literal('illustration'),
        /** SVG, PNG, JPG or WebP file in the assets folder, or the same as a data: URL */
        svg: z.string(),
        caption: z.string().optional(),
        /** Draw the lines in, then fade the colours in */
        draw: z.boolean().default(true),
        /** Move every colour to the nearest style C colour */
        recolor: z.boolean().default(false),
    }),
    /** Two columns, one row at a time: before / after, wrong word / right word */
    z.object({ ...base, type: z.literal('compare'), headers: z.tuple([z.string(), z.string()]), rows: z.array(z.object({ left: z.string(), right: z.string() })).min(1) }),
    /** Numbered steps joined by a line */
    z.object({ ...base, type: z.literal('steps'), title: z.string().optional(), steps: z.array(z.string()).min(1) }),
    /** A question, its options one by one, then the right one lit (when one is marked right) */
    z.object({ ...base, type: z.literal('quiz'), question: z.string(), options: z.array(z.object({ text: z.string(), mark })).min(1) }),
    /** One big figure with a label under it */
    z.object({ ...base, type: z.literal('number'), value: z.string(), label: z.string().optional(), sub: z.string().optional() }),
    z.object({ ...base, type: z.literal('chart'), title: z.string().optional(), bars: z.array(z.object({ label: z.string(), value: z.number(), text: z.string() })) }),
    z.object({ ...base, type: z.literal('definition'), word: z.string(), phonetic: z.string().optional(), meaning: z.string().optional(), example: z.string().optional() }),
    z.object({ ...base, type: z.literal('checklist'), title: z.string().optional(), items: z.array(z.object({ text: z.string(), mark })).min(1) }),
    z.object({ ...base, type: z.literal('artwork'), name: z.string(), caption: z.string().optional() }),
    z.object({ ...base, type: z.literal('timeline'), title: z.string().optional(), steps: z.array(z.object({ when: z.string(), text: z.string().optional() })).min(2) }),
    z.object({ ...base, type: z.literal('callout'), label: z.string(), text: z.string().optional(), mark }),
    z.object({ ...base, type: z.literal('grid'), title: z.string().optional(), cells: z.array(z.object({ text: z.string(), sub: z.string().optional() })).min(2).max(6) }),
    z.object({ ...base, type: z.literal('percent'), value: z.number(), text: z.string(), label: z.string().optional(), sub: z.string().optional() }),
    z.object({ ...base, type: z.literal('quote'), text: z.string(), by: z.string().optional() }),
    z.object({ ...base, type: z.literal('outro'), text: z.string(), sub: z.string().optional() }),
]);

export const specSchema = z
    .object({
        format: z.literal(SPEC_FORMAT),
        title: z.string(),
        size: z.enum(['9:16', '16:9', '1:1']).default('9:16'),
        fps: z.number().int().min(1).max(60).default(30),
        duration: z.number().positive(),
        /** File names inside the assets folder given to the renderer */
        audio: z.string().optional(),
        /** Filmed video under everything (cam mode) */
        background: z.object({ video: z.string(), muted: z.boolean().default(true) }).optional(),
        tag: z.string().optional(),
        label: z.string().optional(),
        scenes: z.array(sceneSchema),
        captions: z.array(z.object({ start: z.number(), end: z.number(), text: z.string(), lang: z.enum(['vi', 'en']).default('vi') })).default([]),
        /** "word": short pages, the word being said lights up. "line": the whole line at once. "off": none. */
        captionStyle: z.enum(['word', 'line', 'off']).default('word'),
        /** Accent colour (the lime of Style C): lime, sky, peach, mint, violet */
        accent: z.enum(ACCENT_IDS).default('lime'),
        /** How captions are drawn: khung (default), vien-chu, karaoke, bong-bong, toi-gian */
        captionLook: z.enum(['khung', 'vien-chu', 'karaoke', 'bong-bong', 'toi-gian']).default('khung'),
        /** Where: duoi (under the scene, default), giua (just under it), tren (top of the frame) */
        captionPos: z.enum(['duoi', 'giua', 'tren']).default('duoi'),
        captionSize: z.enum(['nho', 'vua', 'lon']).default('vua'),
        /** Most words on one page (3 to 8); 0 = automatic */
        captionWords: z.number().int().min(0).max(8).default(0),
        /** Look: kem (default), toi, toi-gian, so-tay */
        theme: z.enum(THEMES).default('kem'),
        transition: z.enum(TRANSITIONS).default('mo'),
        motion: z.enum(MOTIONS).default('vua'),
        shape: z.enum(SHAPES).default('auto'),
        backdrop: z.enum(BACKDROPS).default('doi-mau'),
        font: z.enum(FONTS).default('inter'),
        /** UI sounds (Kenney, CC0) on scene changes, items and taps */
        sfx: z.boolean().default(true),
        /** Thin bar at the top showing how far into the video we are */
        progress: z.boolean().default(true),
        /** The progress bar: along the top, a piece per scene, or a dot per scene */
        progressStyle: z.enum(PROGRESS_STYLES).default('thanh'),
        /** Picture size of the mp4: cao = 1080 on the short side, nhe = 720 (a smaller file) */
        quality: z.enum(QUALITIES).default('cao'),
        /** Portrait layout: chuan, or day (a taller stage, text scenes grow to fill it) */
        fill: z.enum(FILLS).default('chuan'),
        /** How loud the user's own music sits under the voice; the mix itself is done by the Python tool (ffmpeg), the studio only carries the choice */
        musicLevel: z.enum(MUSIC_LEVELS).default('vua'),
        /** A "2/5" badge on the content scenes */
        counter: z.boolean().default(false),
        /** A corner mark: text, or an image kept as a data URL (drawn only in <img>, never as raw SVG) */
        watermark: z
            .object({
                kind: z.enum(['chu', 'anh']),
                text: z.string().max(20).default('Lexica'),
                pos: z.enum(WATERMARK_POS).default('duoi-trai'),
                opacity: z.number().min(0.4).max(1).default(0.8),
                image: z
                    .string()
                    .max(280_000)
                    .regex(/^data:image\/(png|svg\+xml|webp);base64,/)
                    .optional(),
            })
            .optional(),
        coverLayout: z.enum(COVER_LAYOUTS).default('khoi'),
        drift: z.boolean().default(false),
        variety: z.enum(VARIETIES).default('tat'),
        decor: z.enum(DECORS).default('khong'),
        sceneStyle: z.enum(SCENE_STYLES).default('goc'),
        /** Cover image (thumbnail); defaults to the title */
        cover: z.object({ title: z.string().optional(), sub: z.string().optional() }).optional(),
    })
    .superRefine((s, ctx) => {
        s.scenes.forEach((sc, i) => {
            if (sc.end <= sc.start) ctx.addIssue({ code: 'custom', path: ['scenes', i, 'end'], message: `cảnh ${i + 1}: end phải sau start` });
            if (sc.end > s.duration + 0.05) ctx.addIssue({ code: 'custom', path: ['scenes', i, 'end'], message: `cảnh ${i + 1} kết thúc sau khi video hết (${sc.end} > ${s.duration})` });
        });
    });

export type Spec = z.infer<typeof specSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type SceneOf<T extends Scene['type']> = Extract<Scene, { type: T }>;

/** Plain-language errors for a broken spec. */
export function checkSpec(input: unknown): { ok: true; spec: Spec } | { ok: false; errors: string[] } {
    const r = specSchema.safeParse(input);
    if (r.success) return { ok: true, spec: r.data };
    return { ok: false, errors: r.error.issues.map(i => `${i.path.join('.') || '(gốc)'}: ${i.message}`) };
}
