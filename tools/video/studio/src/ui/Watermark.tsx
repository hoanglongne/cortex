import { useLayout } from '../layout';
import type { Spec } from '../spec';
import { useTheme } from '../theme';

/** The corner mark: the text with an accent dot, or the logo image. The image is only ever drawn through <img> (a browser runs no script in it). */
export function Watermark({ mark, lift = false }: { mark: NonNullable<Spec['watermark']>; lift?: boolean }) {
    const C = useTheme();
    const { px, tagTop, labelTop, width } = useLayout();
    const bottom = mark.pos.startsWith('duoi');
    const right = mark.pos.endsWith('phai');
    const top = (bottom ? labelTop : tagTop) + (lift ? px(100) : 0);
    const side = px(60);
    const image = mark.kind === 'anh' ? mark.image : undefined;
    return (
        <div style={{ position: 'absolute', top, [right ? 'right' : 'left']: side, opacity: mark.opacity, display: 'flex', alignItems: 'center', gap: px(12), maxWidth: width * 0.3 }}>
            {image ? (
                <img src={image} alt="" style={{ height: px(72), maxWidth: px(260), objectFit: 'contain' }} />
            ) : (
                <>
                    <div style={{ width: px(20), height: px(20), borderRadius: '50%', background: C.lime, border: `${px(3)}px solid ${C.fg}` }} />
                    <div style={{ fontSize: px(34), fontWeight: 700, color: C.fg }}>{mark.text}</div>
                </>
            )}
        </div>
    );
}
