/** Loads the studio bundle (public/lexvid-web, built by tools/video/studio `npm run build:web`) on first use. */
const BASE = '/lexvid-web/';

export type PreviewHandle = { update: (spec: unknown) => string[]; seek: (seconds: number) => void; destroy: () => void };
export type Studio = {
    renderVideo: (spec: unknown, o: { onProgress?: (p: number) => void; signal?: AbortSignal }) => Promise<{ blob: Blob; ext: string }>;
    renderCover: (spec: unknown) => Promise<Blob>;
    mountPreview: (el: HTMLElement, spec: unknown) => PreviewHandle;
};

let studio: Promise<Studio> | null = null;
export function loadStudio(): Promise<Studio> {
    studio ??= (async () => {
        if (!document.querySelector('link[data-lexvid]')) {
            const l = document.createElement('link');
            l.rel = 'stylesheet';
            l.href = `${BASE}lexvid.css`;
            l.dataset.lexvid = '1';
            document.head.appendChild(l);
        }
        return (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `${BASE}lexvid.js`)) as Studio;
    })();
    studio.catch(() => (studio = null));
    return studio;
}
