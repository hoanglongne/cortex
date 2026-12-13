/**
 * Build options set in the dashboard (tab Nội dung → Tuỳ chỉnh dựng). The same names, defaults and
 * limits as tools/video/lexvid/options.py; the video package carries them as "options".
 */
/** English voices of the Kokoro model, with a label to pick from. Same list as lexvid/options.py. */
export const VOICES: { id: string; label: string }[] = [
    { id: 'af_heart', label: 'Heart (nữ Mỹ, mặc định)' },
    { id: 'af_alloy', label: 'Alloy (nữ Mỹ)' },
    { id: 'af_aoede', label: 'Aoede (nữ Mỹ)' },
    { id: 'af_bella', label: 'Bella (nữ Mỹ)' },
    { id: 'af_jessica', label: 'Jessica (nữ Mỹ)' },
    { id: 'af_kore', label: 'Kore (nữ Mỹ)' },
    { id: 'af_nicole', label: 'Nicole (nữ Mỹ)' },
    { id: 'af_nova', label: 'Nova (nữ Mỹ)' },
    { id: 'af_river', label: 'River (nữ Mỹ)' },
    { id: 'af_sarah', label: 'Sarah (nữ Mỹ)' },
    { id: 'af_sky', label: 'Sky (nữ Mỹ)' },
    { id: 'am_adam', label: 'Adam (nam Mỹ)' },
    { id: 'am_echo', label: 'Echo (nam Mỹ)' },
    { id: 'am_eric', label: 'Eric (nam Mỹ)' },
    { id: 'am_fenrir', label: 'Fenrir (nam Mỹ)' },
    { id: 'am_liam', label: 'Liam (nam Mỹ)' },
    { id: 'am_michael', label: 'Michael (nam Mỹ)' },
    { id: 'am_onyx', label: 'Onyx (nam Mỹ)' },
    { id: 'am_puck', label: 'Puck (nam Mỹ)' },
    { id: 'am_santa', label: 'Santa (nam Mỹ)' },
    { id: 'bf_alice', label: 'Alice (nữ Anh)' },
    { id: 'bf_emma', label: 'Emma (nữ Anh)' },
    { id: 'bf_isabella', label: 'Isabella (nữ Anh)' },
    { id: 'bf_lily', label: 'Lily (nữ Anh)' },
    { id: 'bm_daniel', label: 'Daniel (nam Anh)' },
    { id: 'bm_fable', label: 'Fable (nam Anh)' },
    { id: 'bm_george', label: 'George (nam Anh)' },
    { id: 'bm_lewis', label: 'Lewis (nam Anh)' },
];
export const ACCENTS = ['lime', 'sky', 'peach', 'mint', 'violet', 'vang', 'cam', 'hong', 'xanh-duong', 'do'] as const;
export const CAPTIONS = ['word', 'line', 'off'] as const;
/** The look of the video. Same ids as lexvid/options.py (THEMES) and the studio (theme.ts). */
export const THEMES = [
    { id: 'kem', label: 'Giấy kem', swatch: '#FFF8EE' },
    { id: 'toi', label: 'Tối', swatch: '#141414' },
    { id: 'toi-gian', label: 'Tối giản', swatch: '#FAF9F6' },
    { id: 'so-tay', label: 'Sổ tay', swatch: '#FBF7EA' },
    { id: 'pastel', label: 'Pastel', swatch: '#FDF6FF' },
    { id: 'tuong-phan', label: 'Tương phản cao', swatch: '#FFFFFF' },
] as const;
/** How one scene gives way to the next. Same ids as lexvid/options.py (TRANSITIONS) and the studio (transitions.ts). */
export const TRANSITIONS = [
    { id: 'mo', label: 'Mờ dần (mặc định)' },
    { id: 'truot', label: 'Trượt ngang' },
    { id: 'day-len', label: 'Đẩy lên' },
    { id: 'phong', label: 'Phóng to' },
    { id: 'lat', label: 'Lật thẻ' },
    { id: 'quet', label: 'Quét màu' },
    { id: 'cat', label: 'Cắt thẳng' },
    { id: 'tu-dong', label: 'Tự đổi xen kẽ' },
] as const;
/** How bouncy things appear. Same ids as lexvid/options.py (MOTIONS) and the studio (anim.ts). */
export const MOTIONS = [
    { id: 'nhe', label: 'Nhẹ' },
    { id: 'vua', label: 'Vừa (mặc định)' },
    { id: 'vui', label: 'Vui' },
    { id: 'manh', label: 'Mạnh' },
] as const;
/** Shape of blocks. Same ids as lexvid/options.py (SHAPES) and the studio (theme.ts). */
export const SHAPES = [
    { id: 'auto', label: 'Theo phong cách (mặc định)' },
    { id: 'khoi', label: 'Khối viền đậm' },
    { id: 'mem', label: 'Mềm' },
    { id: 'vuong', label: 'Vuông' },
    { id: 'vien', label: 'Chỉ viền' },
] as const;
/** The background. Same ids as lexvid/options.py (BACKDROPS) and the studio (theme.ts). */
export const BACKDROPS = [
    { id: 'doi-mau', label: 'Đổi tông theo cảnh (mặc định)' },
    { id: 'tron', label: 'Một màu' },
    { id: 'cham', label: 'Chấm bi' },
    { id: 'ke-dong', label: 'Giấy kẻ' },
    { id: 'luoi', label: 'Lưới ô vuông' },
    { id: 'vet-mau', label: 'Vệt màu trôi' },
    { id: 'hat', label: 'Hạt giấy' },
] as const;
/** The font. Same ids as lexvid/options.py (FONTS) and the studio (theme.ts). */
export const FONTS = [
    { id: 'inter', label: 'Inter (mặc định)' },
    { id: 'be-vietnam', label: 'Be Vietnam Pro' },
    { id: 'lexend', label: 'Lexend' },
    { id: 'nunito', label: 'Nunito' },
    { id: 'mono', label: 'JetBrains Mono' },
] as const;
/** The progress bar, the corner mark and the cover. Same ids as lexvid/options.py and the studio spec. */
export const PROGRESS_STYLES = [
    { id: 'thanh', label: 'Thanh trên cùng (mặc định)' },
    { id: 'doan', label: 'Chia đoạn theo cảnh' },
    { id: 'cham', label: 'Chấm theo cảnh' },
] as const;
export const VARIETIES = [
    { id: 'tat', label: 'Tắt (mặc định)' },
    { id: 'tu-dong', label: 'Tự đổi bố cục theo cảnh' },
    { id: 'da-dang', label: 'Đa dạng: xen kẽ kiểu thẻ, kiểu app, kiểu không khung' },
] as const;
export const DECORS = [
    { id: 'khong', label: 'Không (mặc định)' },
    { id: 'it', label: 'Ít' },
    { id: 'nhieu', label: 'Nhiều' },
] as const;
export const SCENE_STYLES = [
    { id: 'goc', label: 'Gốc (mặc định)' },
    { id: 'dep', label: 'Chau chuốt: đang gõ, đếm số, gõ thư…' },
] as const;
export const WATERMARKS = [
    { id: 'khong', label: 'Không có (mặc định)' },
    { id: 'chu', label: 'Chữ' },
    { id: 'anh', label: 'Logo ảnh' },
] as const;
export const WATERMARK_POS = [
    { id: 'duoi-trai', label: 'Dưới trái' },
    { id: 'tren-phai', label: 'Trên phải' },
    { id: 'tren-trai', label: 'Trên trái' },
    { id: 'duoi-phai', label: 'Dưới phải' },
] as const;
/** Picture size of the mp4. Same ids as lexvid/options.py (QUALITIES) and the studio spec. */
export const QUALITIES = [
    { id: 'cao', label: 'Nét (1080p)' },
    { id: 'nhe', label: 'Nhẹ (720p, file nhỏ hơn)' },
] as const;
/** How loud the music you add sits under the voice. Same ids as lexvid/options.py (MUSIC_LEVELS). */
export const MUSIC_LEVELS = [
    { id: 'nho', label: 'Nhỏ' },
    { id: 'vua', label: 'Vừa' },
    { id: 'to', label: 'To' },
] as const;
/** Portrait layout. Same ids as lexvid/options.py (FILLS) and the studio spec. */
export const FILLS = [
    { id: 'chuan', label: 'Chuẩn (mặc định)' },
    { id: 'day', label: 'Đầy khung (khung dọc)' },
] as const;
export const COVER_LAYOUTS = [
    { id: 'khoi', label: 'Hai khối nghiêng (mặc định)' },
    { id: 'chu-lon', label: 'Chữ lớn' },
] as const;
/** A logo is kept inside the options as a data URL: only these kinds, at most this long (about 200 KB of file) */
export const IMAGE_PREFIXES = ['data:image/png;base64,', 'data:image/svg+xml;base64,', 'data:image/webp;base64,'] as const;
export const IMAGE_MAX = 280_000;
export type ProgressStyleId = (typeof PROGRESS_STYLES)[number]['id'];
export type VarietyId = (typeof VARIETIES)[number]['id'];
export type DecorId = (typeof DECORS)[number]['id'];
export type SceneStyleId = (typeof SCENE_STYLES)[number]['id'];
export type WatermarkId = (typeof WATERMARKS)[number]['id'];
export type WatermarkPosId = (typeof WATERMARK_POS)[number]['id'];
export type FillId = (typeof FILLS)[number]['id'];
export type MusicLevelId = (typeof MUSIC_LEVELS)[number]['id'];
export type QualityId = (typeof QUALITIES)[number]['id'];
export type CoverLayoutId = (typeof COVER_LAYOUTS)[number]['id'];
export type ShapeId = (typeof SHAPES)[number]['id'];
export type BackdropId = (typeof BACKDROPS)[number]['id'];
export type FontId = (typeof FONTS)[number]['id'];
export type TransitionId = (typeof TRANSITIONS)[number]['id'];
export type MotionId = (typeof MOTIONS)[number]['id'];
export type Accent = (typeof ACCENTS)[number];
/** How captions are drawn. Same ids as lexvid/options.py (CAPTION_LOOKS) and the studio spec. */
export const CAPTION_LOOKS = [
    { id: 'khung', label: 'Khung (mặc định)' },
    { id: 'vien-chu', label: 'Chữ viền' },
    { id: 'karaoke', label: 'Karaoke' },
    { id: 'bong-bong', label: 'Bong bóng' },
    { id: 'toi-gian', label: 'Tối giản' },
] as const;
export const CAPTION_POS = [
    { id: 'duoi', label: 'Dưới khung cảnh' },
    { id: 'giua', label: 'Sát khung cảnh' },
    { id: 'tren', label: 'Trên cùng' },
] as const;
export const CAPTION_SIZES = [
    { id: 'nho', label: 'Nhỏ' },
    { id: 'vua', label: 'Vừa' },
    { id: 'lon', label: 'Lớn' },
] as const;
export type CaptionMode = (typeof CAPTIONS)[number];
export type CaptionLook = (typeof CAPTION_LOOKS)[number]['id'];
export type CaptionPos = (typeof CAPTION_POS)[number]['id'];
export type CaptionSize = (typeof CAPTION_SIZES)[number]['id'];
export type ThemeId = (typeof THEMES)[number]['id'];

export type VideoOptions = {
    /** English voice (an id from VOICES) */
    voice: string;
    /** English voice speed */
    speed: number;
    /** Seconds between the parts of a scene */
    gap: number;
    /** Seconds after each scene */
    sceneGap: number;
    /** Quiet before the first word */
    lead: number;
    captions: CaptionMode;
    sfx: boolean;
    progress: boolean;
    aiLabel: boolean;
    tag: string;
    accent: Accent;
    theme: ThemeId;
    transition: TransitionId;
    motion: MotionId;
    progressStyle: ProgressStyleId;
    sceneStyle: SceneStyleId;
    decor: DecorId;
    drift: boolean;
    variety: VarietyId;
    counter: boolean;
    watermark: WatermarkId;
    watermarkText: string;
    watermarkPos: WatermarkPosId;
    /** 0.4 to 1 */
    watermarkOpacity: number;
    /** A data URL (png, svg or webp), only used when watermark is `anh` */
    watermarkImage: string;
    coverLayout: CoverLayoutId;
    quality: QualityId;
    musicLevel: MusicLevelId;
    fill: FillId;
    shape: ShapeId;
    backdrop: BackdropId;
    font: FontId;
    captionLook: CaptionLook;
    captionPos: CaptionPos;
    captionSize: CaptionSize;
    /** Most words on one caption page, 3 to 8; 0 = automatic */
    captionWords: number;
};

export const DEFAULT_OPTIONS: VideoOptions = {
    voice: 'af_heart',
    speed: 0.92,
    gap: 0.15,
    sceneGap: 0.45,
    lead: 0.25,
    captions: 'word',
    sfx: true,
    progress: true,
    aiLabel: true,
    tag: '',
    accent: 'lime',
    theme: 'kem',
    transition: 'mo',
    motion: 'vua',
    progressStyle: 'thanh',
    sceneStyle: 'goc',
    decor: 'khong',
    drift: false,
    variety: 'tat',
    counter: false,
    watermark: 'khong',
    watermarkText: 'Lexica',
    watermarkPos: 'duoi-trai',
    watermarkOpacity: 0.8,
    watermarkImage: '',
    coverLayout: 'khoi',
    quality: 'cao',
    musicLevel: 'vua',
    fill: 'chuan',
    shape: 'auto',
    backdrop: 'doi-mau',
    font: 'inter',
    captionLook: 'khung',
    captionPos: 'duoi',
    captionSize: 'vua',
    captionWords: 0,
};

export const LIMITS = { speed: [0.6, 1.3], gap: [0, 1.5], sceneGap: [0, 2], lead: [0, 2] } as const;

/** Rhythm presets: voice speed and the quiet between parts and scenes. */
export const PACES: { id: string; label: string; speed: number; gap: number; sceneGap: number }[] = [
    { id: 'cham', label: 'Chậm rãi', speed: 0.8, gap: 0.35, sceneGap: 0.9 },
    { id: 'chuan', label: 'Chuẩn', speed: DEFAULT_OPTIONS.speed, gap: DEFAULT_OPTIONS.gap, sceneGap: DEFAULT_OPTIONS.sceneGap },
    { id: 'nhanh', label: 'Nhanh', speed: 1.05, gap: 0.1, sceneGap: 0.3 },
];

/** Anything missing or out of range falls back to the default; unknown keys are dropped. */
export function normalizeOptions(raw: unknown): VideoOptions {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const o = { ...DEFAULT_OPTIONS };
    for (const k of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
        const x = Number(r[k]);
        if (k in r && Number.isFinite(x)) o[k] = Math.round(Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], x)) * 1000) / 1000;
    }
    if ((CAPTIONS as readonly unknown[]).includes(r.captions)) o.captions = r.captions as CaptionMode;
    if (VOICES.some(v => v.id === r.voice)) o.voice = r.voice as string;
    if (TRANSITIONS.some(l => l.id === r.transition)) o.transition = r.transition as TransitionId;
    if (PROGRESS_STYLES.some(l => l.id === r.progressStyle)) o.progressStyle = r.progressStyle as ProgressStyleId;
    if (typeof r.drift === 'boolean') o.drift = r.drift;
    if (VARIETIES.some(l => l.id === r.variety)) o.variety = r.variety as VarietyId;
    if (DECORS.some(l => l.id === r.decor)) o.decor = r.decor as DecorId;
    if (SCENE_STYLES.some(l => l.id === r.sceneStyle)) o.sceneStyle = r.sceneStyle as SceneStyleId;
    if (WATERMARKS.some(l => l.id === r.watermark)) o.watermark = r.watermark as WatermarkId;
    if (WATERMARK_POS.some(l => l.id === r.watermarkPos)) o.watermarkPos = r.watermarkPos as WatermarkPosId;
    if (FILLS.some(l => l.id === r.fill)) o.fill = r.fill as FillId;
    if (MUSIC_LEVELS.some(l => l.id === r.musicLevel)) o.musicLevel = r.musicLevel as MusicLevelId;
    if (QUALITIES.some(l => l.id === r.quality)) o.quality = r.quality as QualityId;
    if (COVER_LAYOUTS.some(l => l.id === r.coverLayout)) o.coverLayout = r.coverLayout as CoverLayoutId;
    if (typeof r.counter === 'boolean') o.counter = r.counter;
    if (typeof r.watermarkText === 'string' && r.watermarkText.trim()) o.watermarkText = [...r.watermarkText.trim()].slice(0, 20).join('');
    if (typeof r.watermarkOpacity === 'number' && Number.isFinite(r.watermarkOpacity)) o.watermarkOpacity = Math.round(Math.min(1, Math.max(0.4, r.watermarkOpacity)) * 100) / 100;
    if (typeof r.watermarkImage === 'string' && r.watermarkImage.length <= IMAGE_MAX && IMAGE_PREFIXES.some(p => (r.watermarkImage as string).startsWith(p))) o.watermarkImage = r.watermarkImage;
    // No picture to show: fall back to the text
    if (o.watermark === 'anh' && !o.watermarkImage) o.watermark = 'chu';
    if (SHAPES.some(l => l.id === r.shape)) o.shape = r.shape as ShapeId;
    if (BACKDROPS.some(l => l.id === r.backdrop)) o.backdrop = r.backdrop as BackdropId;
    if (FONTS.some(l => l.id === r.font)) o.font = r.font as FontId;
    if (MOTIONS.some(l => l.id === r.motion)) o.motion = r.motion as MotionId;
    if (CAPTION_LOOKS.some(l => l.id === r.captionLook)) o.captionLook = r.captionLook as CaptionLook;
    if (CAPTION_POS.some(l => l.id === r.captionPos)) o.captionPos = r.captionPos as CaptionPos;
    if (CAPTION_SIZES.some(l => l.id === r.captionSize)) o.captionSize = r.captionSize as CaptionSize;
    if (typeof r.captionWords === 'number' && Number.isFinite(r.captionWords)) o.captionWords = r.captionWords < 3 ? 0 : Math.min(8, Math.round(r.captionWords));
    if (THEMES.some(t => t.id === r.theme)) o.theme = r.theme as ThemeId;
    if ((ACCENTS as readonly unknown[]).includes(r.accent)) o.accent = r.accent as Accent;
    for (const k of ['sfx', 'progress', 'aiLabel'] as const) if (typeof r[k] === 'boolean') o[k] = r[k];
    if (typeof r.tag === 'string' && r.tag.trim()) o.tag = r.tag.trim().slice(0, 24);
    return o;
}

/** Looks offered as one-click buttons ("Phong cách:"). Each sets only the look, never the pace or the voice. */
export const STYLE_PRESETS: { id: string; label: string; swatch: string; options: Partial<VideoOptions> }[] = [
    { id: 'mac-dinh', label: 'Mặc định', swatch: '#FFF8EE', options: { theme: 'kem', accent: 'lime' } },
    { id: 'toi', label: 'Tối', swatch: '#141414', options: { theme: 'toi', accent: 'lime' } },
    { id: 'toi-gian', label: 'Tối giản', swatch: '#FAF9F6', options: { theme: 'toi-gian', accent: 'lime' } },
    { id: 'so-tay', label: 'Sổ tay', swatch: '#FBF7EA', options: { theme: 'so-tay', accent: 'lime' } },
    { id: 'pastel', label: 'Pastel', swatch: '#FDF6FF', options: { theme: 'pastel', accent: 'lime' } },
    { id: 'tuong-phan', label: 'Tương phản cao', swatch: '#FFFFFF', options: { theme: 'tuong-phan', accent: 'lime' } },
    // Bundles: a look plus font, captions and motion that go with it
    { id: 'sach-se', label: 'Sạch sẽ', swatch: '#FAF9F6', options: { theme: 'toi-gian', accent: 'lime', font: 'be-vietnam', captionLook: 'toi-gian' } },
    { id: 'tiktok', label: 'TikTok sôi động', swatch: '#C6F432', options: { theme: 'kem', accent: 'lime', motion: 'vui', captionLook: 'vien-chu', decor: 'nhieu', transition: 'truot', drift: true } },
    { id: 'dem', label: 'Đêm', swatch: '#D8C8FF', options: { theme: 'toi', accent: 'violet', captionLook: 'karaoke' } },
    { id: 'so-tay-nunito', label: 'Sổ tay Nunito', swatch: '#F4EFD9', options: { theme: 'so-tay', accent: 'lime', font: 'nunito', backdrop: 'ke-dong' } },
];

/** The preset whose every choice matches (the one that sets most choices wins), or null when the options were tuned by hand. */
export const activeStyle = (o: VideoOptions) =>
    [...STYLE_PRESETS]
        .sort((a, b) => Object.keys(b.options).length - Object.keys(a.options).length)
        .find(p => (Object.entries(p.options) as [keyof VideoOptions, unknown][]).every(([k, v]) => o[k] === v))?.id ?? null;
