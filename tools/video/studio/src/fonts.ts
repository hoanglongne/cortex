import { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import '@fontsource/inter/vietnamese-500.css';
import '@fontsource/inter/vietnamese-600.css';
import '@fontsource/inter/vietnamese-700.css';
import '@fontsource/inter/vietnamese-800.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/lexend/vietnamese-500.css';
import '@fontsource/lexend/vietnamese-600.css';
import '@fontsource/lexend/vietnamese-700.css';
import '@fontsource/lexend/vietnamese-800.css';
import '@fontsource/lexend/latin-500.css';
import '@fontsource/lexend/latin-600.css';
import '@fontsource/lexend/latin-700.css';
import '@fontsource/lexend/latin-800.css';
import '@fontsource/nunito/vietnamese-500.css';
import '@fontsource/nunito/vietnamese-600.css';
import '@fontsource/nunito/vietnamese-700.css';
import '@fontsource/nunito/vietnamese-800.css';
import '@fontsource/nunito/latin-500.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/jetbrains-mono/vietnamese-500.css';
import '@fontsource/jetbrains-mono/vietnamese-600.css';
import '@fontsource/jetbrains-mono/vietnamese-700.css';
import '@fontsource/jetbrains-mono/vietnamese-800.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/jetbrains-mono/latin-800.css';
import type { FontId } from './theme';

/** The name the browser knows each font by (the family in its @font-face) */
const FAMILY: Record<FontId, string> = { inter: 'Inter', 'be-vietnam': 'Be Vietnam Pro', lexend: 'Lexend', nunito: 'Nunito', mono: 'JetBrains Mono' };

/** Load one font in all the weights the video uses (with Vietnamese marks) */
export function loadFont(font: FontId): Promise<unknown> {
    const family = FAMILY[font];
    return Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px '${family}'`, 'Tiếng Việt Ưu Ở Ữ ặ ỡ Aa'))).catch(() => undefined);
}

/** Hold every frame until the chosen font is ready, so no frame renders in a fallback font. Only that font is waited for. (The browser build awaits loadFont before it renders.) */
export function useFont(font: FontId) {
    const [handle] = useState(() => (typeof document !== 'undefined' ? delayRender(`font ${font}`) : null));
    useEffect(() => {
        if (handle === null) return;
        loadFont(font).finally(() => continueRender(handle));
    }, [handle, font]);
}
