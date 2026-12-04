import { C } from '../theme';
import { useLayout } from '../layout';
import { useTime } from '../anim';
import type { Spec } from '../spec';

/** What is being said now. English lines get the lime highlight, like the dashboard's teleprompter. */
export function Captions({ captions, onVideo }: { captions: Spec['captions']; onVideo: boolean }) {
    const t = useTime();
    const { px, captionsTop, width, kind } = useLayout();
    const cue = captions.find(c => t >= c.start && t < c.end);
    if (!cue) return null;
    const en = cue.lang === 'en';
    const boxed = en || onVideo;
    return (
        <div style={{ position: 'absolute', top: captionsTop, left: 0, width, display: 'flex', justifyContent: 'center' }}>
            <div
                style={{
                    maxWidth: px(kind === 'landscape' ? 1500 : 920),
                    padding: boxed ? `${px(16)}px ${px(28)}px` : 0,
                    background: en ? C.lime : boxed ? C.surface : 'transparent',
                    border: boxed ? `${px(5)}px solid ${C.line}` : 'none',
                    borderRadius: px(26),
                    fontSize: px(kind === 'portrait' ? 58 : 52),
                    lineHeight: 1.3,
                    fontWeight: 700,
                    textAlign: 'center',
                    color: C.ink,
                }}
            >
                {cue.text}
            </div>
        </div>
    );
}
