/**
 * A part of a page with its name on a coloured strip: the same coloured blocks as the
 * main screens, for pages that hold several things (Bạn học, Lớp học, Bắt gặp).
 * `aside` sits at the right of the name (a count, a small button).
 */
export function BlockSection({ color, title, icon, aside, className = '', bodyClassName = 'p-4', children, ...rest }: {
    color: string;
    title: string;
    icon?: React.ReactNode;
    aside?: React.ReactNode;
    className?: string;
    bodyClassName?: string;
    children: React.ReactNode;
    id?: string;
    'data-testid'?: string;
}) {
    return (
        <section className={`lx-hard overflow-hidden rounded-[24px] bg-surface ${className}`} {...rest}>
            <div className="flex min-h-12 items-center gap-2.5 border-b-2 border-[var(--outline)] px-4 py-2 text-[var(--on-block)]" style={{ background: color }}>
                {icon && <span className="shrink-0 [&>svg]:h-5 [&>svg]:w-5 [&>svg]:stroke-[2.4]">{icon}</span>}
                <h2 className="min-w-0 flex-1 text-lg font-extrabold leading-tight tracking-[-0.02em]">{title}</h2>
                {aside && <div className="shrink-0 text-sm font-bold">{aside}</div>}
            </div>
            <div className={bodyClassName}>{children}</div>
        </section>
    );
}

/** One look for every text box, select and code box on these pages. Add the height and text size. */
export const fieldClass = 'rounded-2xl border-2 border-[var(--outline)] bg-bg px-3.5 text-ink placeholder:text-subtle outline-none focus:ring-2 focus:ring-accent';
