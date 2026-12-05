import { staticFile } from 'remotion';

/** A file named in the spec: from the assets folder, or a full URL (blob:, data:, https:) when building in the browser. */
export const asset = (name: string) => (/^(blob:|data:|https?:)/.test(name) ? name : staticFile(name));
