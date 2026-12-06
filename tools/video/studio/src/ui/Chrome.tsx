import { useTheme } from '../theme';
import { useLayout } from '../layout';

/** Tag pill and title at the top, small honest label at the bottom. */
export function Chrome({ tag, title, label, onVideo }: { tag?: string; title?: string; label?: string; onVideo: boolean }) {
    const C = useTheme();
    const { px, tagTop, labelTop, width } = useLayout();
    return (
        <>
            {tag && (
                <div style={{ position: 'absolute', top: tagTop, width, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: px(18) }}>
                    <div
                        style={{
                            background: C.lime,
                            border: `${px(5)}px solid ${C.line}`,
                            borderRadius: px(40),
                            boxShadow: `${px(5)}px ${px(5)}px 0 ${C.line}`,
                            padding: `${px(8)}px ${px(32)}px`,
                            fontSize: px(40),
                            fontWeight: 700,
                        }}
                    >
                        {tag}
                    </div>
                    {title && !onVideo && <div style={{ fontSize: px(42), fontWeight: 500, color: C.subtle }}>{title}</div>}
                </div>
            )}
            {label && (
                <div
                    style={{
                        position: 'absolute',
                        top: labelTop,
                        width,
                        textAlign: 'center',
                        fontSize: px(32),
                        fontWeight: 500,
                        color: onVideo ? C.surface : C.subtle,
                        textShadow: onVideo ? '0 1px 4px rgba(0,0,0,.6)' : 'none',
                    }}
                >
                    {label}
                </div>
            )}
        </>
    );
}
