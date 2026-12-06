/** Named sets of build options kept in Supabase (table dash_video_presets). Plan: issue #246. */
import { normalizeOptions, type VideoOptions } from './video-options';

export type Preset = { id: string; product: string; name: string; options: Partial<VideoOptions> };

/** Returns what is wrong with a new preset name, or '' when it is fine. */
export function presetNameError(name: string, presets: Preset[], exceptId?: string): string {
    const n = name.trim();
    if (!n) return 'Cần đặt tên cho mẫu';
    if (n.length > 40) return 'Tên mẫu tối đa 40 ký tự';
    if (presets.some(p => p.id !== exceptId && p.name.trim().toLowerCase() === n.toLowerCase())) return 'Đã có mẫu tên này';
    return '';
}

/** True when the options are exactly what the preset gives (after the same clean-up the dashboard applies). */
export const matchesPreset = (options: VideoOptions, preset: Preset) => JSON.stringify(normalizeOptions(preset.options)) === JSON.stringify(normalizeOptions(options));
