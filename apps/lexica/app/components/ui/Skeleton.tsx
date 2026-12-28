/**
 * Grey blocks in the shape of a page, shown while something loads (#343). It stays
 * invisible for the first half second (`lx-late`), so a fast load never flashes it.
 * Plain divs: nothing to run, nothing that counts for the first paint.
 */
export function PageSkeleton() {
    return (
        <div className="min-h-dvh bg-bg" aria-busy="true" aria-label="Đang tải">
            <div className="lx-late mx-auto w-full max-w-md space-y-4 px-4 pt-6" aria-hidden>
                <div className="h-8 w-40 animate-pulse rounded-lg bg-surface-2" />
                <div className="h-36 animate-pulse rounded-3xl bg-surface-2" />
                <div className="h-20 animate-pulse rounded-2xl bg-surface-2" />
                <div className="h-20 animate-pulse rounded-2xl bg-surface-2" />
            </div>
        </div>
    );
}

/** The same idea for a card that is still being made (a question, a word). */
export function CardSkeleton() {
    return (
        <div className="lx-late mx-auto w-full max-w-md space-y-3 py-6" aria-busy="true" aria-label="Đang tải">
            <div className="h-44 animate-pulse rounded-3xl bg-surface-2" />
            <div className="h-14 animate-pulse rounded-2xl bg-surface-2" />
            <div className="h-14 animate-pulse rounded-2xl bg-surface-2" />
        </div>
    );
}
