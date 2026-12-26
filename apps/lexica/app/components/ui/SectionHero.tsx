'use client';

import BackLink from '../BackLink';

/**
 * The top of a screen opened from a tile (Luyện → Đọc, Nói, Viết…): one block in the
 * colour of the tile just tapped, so the learner sees they went into it.
 * Ink text only; `art` sits at the right of the title.
 */
export function SectionHero({ color, title, hint, art, back = 'Quay lại', fallback = '/practice', wide = false, children }: {
    color: string;
    title: string;
    hint?: React.ReactNode;
    art?: React.ReactNode;
    /** Label of the back button; null hides it (main tabs). */
    back?: string | null;
    fallback?: string;
    /** For a name too long to share its row with the art: it takes the whole width, the art goes next to the hint. */
    wide?: boolean;
    children?: React.ReactNode;
}) {
    return (
        <header className="relative overflow-hidden rounded-[28px] border-[2.5px] border-[var(--outline)] p-5 text-[var(--on-block)] shadow-[4px_4px_0_var(--outline)]" style={{ background: color }}>
            {back !== null && <BackLink fallback={fallback} label={back} className="-m-2 mb-1 p-2 text-sm font-bold" />}
            {wide && <h1 className="text-[clamp(30px,9vw,40px)] font-extrabold leading-none tracking-[-0.045em]">{title}</h1>}
            <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                    {!wide && <h1 className="text-[40px] font-extrabold leading-none tracking-[-0.045em]">{title}</h1>}
                    {hint && <p className="mt-2 text-[15px] font-medium leading-snug" data-prose>{hint}</p>}
                </div>
                {art && <div className="shrink-0">{art}</div>}
            </div>
            {children}
        </header>
    );
}
