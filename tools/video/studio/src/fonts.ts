import { continueRender, delayRender } from 'remotion';
import '@fontsource/inter/vietnamese-500.css';
import '@fontsource/inter/vietnamese-600.css';
import '@fontsource/inter/vietnamese-700.css';
import '@fontsource/inter/vietnamese-800.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';

// Hold every frame until Inter (with Vietnamese marks) is ready, so no frame renders in a fallback font
const handle = typeof document !== 'undefined' ? delayRender('Inter') : null;
if (handle !== null) {
    Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Inter`, 'Tiếng Việt Aa')))
        .catch(() => undefined)
        .finally(() => continueRender(handle));
}
