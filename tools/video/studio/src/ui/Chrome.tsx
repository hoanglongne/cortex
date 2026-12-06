import { edge, shadowOf, useTheme } from '../theme';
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
                            border: edge(C, px, 5),
                            borderRadius: px(40),
                            boxShadow: shadowOf(C, px, 5),
                            padding: `${px(8)}px ${px(32)}px`,
                            fontSize: px(40),
                            fontWeight: 700,
                        }}
                    >
                        {tag}
                    </div>
                    {title && !onVideo && <div style={{ fontSize: px(42), fontWeight: 500, color: C.fgSubtle }}>{title}</div>}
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
                        color: onVideo ? C.surface : C.fgSubtle,
                        textShadow: onVideo ? '0 1px 4px rgba(0,0,0,.6)' : 'none',
                    }}
                >
                    {label}
                </div>
            )}
        </>
    );
}
