/** Keep the last few saved versions of a script so one can be brought back. Plan: issue #255. */
export type ScriptVersion = { at: string; script: string };

export const MAX_VERSIONS = 5;

/** Called on save: `previous` is what was stored, `next` is what is about to be stored. Newest first. */
export function pushVersion(versions: ScriptVersion[], previous: string | null | undefined, next: string | null | undefined, now: string): ScriptVersion[] {
    const old = (previous ?? '').trim();
    if (!old || old === (next ?? '').trim() || versions[0]?.script.trim() === old) return versions;
    return [{ at: now, script: old }, ...versions].slice(0, MAX_VERSIONS);
}

export const versionSummary = (v: ScriptVersion) => {
    const n = (v.script.match(/^\s*\[[^\]]*\]/gm) ?? []).length;
    return `${n} cảnh · ${v.script.trim().length} ký tự`;
};
