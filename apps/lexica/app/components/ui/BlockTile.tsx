'use client';

import Link from 'next/link';

/**
 * A big coloured tile (Luyện, Tôi): the whole block is the button. Ink text on a
 * topic colour; `plain` is the quiet surface version for smaller things.
 */
export function BlockTile({ href, onClick, color, className = '', children, ...rest }: { href?: string; onClick?: () => void; color?: string; className?: string; children: React.ReactNode; 'data-testid'?: string }) {
    const cls = `lx-hard lx-press relative flex overflow-hidden rounded-[24px] text-left ${color ? 'text-[var(--on-block)]' : 'bg-surface text-ink'} ${className}`;
    const style = color ? { background: color } : undefined;
    if (href) return <Link href={href} className={cls} style={style} {...rest}>{children}</Link>;
    return <button type="button" onClick={onClick} className={cls} style={style} {...rest}>{children}</button>;
}

/** Title and one short line on a tile. */
export function TileText({ title, hint, small = false }: { title: string; hint?: string; small?: boolean }) {
    return (
        <span className="block min-w-0">
            <span className={`block font-extrabold leading-[1.1] tracking-[-0.03em] ${small ? 'text-[clamp(16px,4.6vw,18px)]' : 'text-[26px]'}`}>{title}</span>
            {hint && <span className="mt-1 block text-sm font-medium leading-tight" data-prose>{hint}</span>}
        </span>
    );
}

/** The page's name, big, as on every main screen. */
export function ScreenTitle({ children }: { children: React.ReactNode }) {
    return <h1 className="text-[44px] font-extrabold leading-none tracking-[-0.045em] text-ink">{children}</h1>;
}
