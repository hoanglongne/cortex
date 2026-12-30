import Link from 'next/link';
import { LEXICA_URL } from '../lib/config';

export type LegalSection = { title: string; body: React.ReactNode };

/** Shared layout of /privacy and /terms (open without signing in): plain sections, readable on a phone. */
export default function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: React.ReactNode; sections: LegalSection[] }) {
    return (
        <div className="min-h-screen bg-bg px-5 py-10">
            <article className="mx-auto max-w-2xl space-y-6 text-[16px] leading-relaxed text-ink-2">
                <header className="space-y-1">
                    <p className="text-sm font-medium text-accent">Cortex cho lớp</p>
                    <h1 className="font-display text-[32px] font-semibold leading-tight text-ink">{title}</h1>
                    <p className="text-sm text-muted">Cập nhật {updated} · bản nháp, đang chờ người đọc lại</p>
                </header>
                <div className="text-ink-2">{intro}</div>
                {sections.map((s, i) => (
                    <section key={s.title} className="space-y-2">
                        <h2 className="font-semibold text-ink">
                            {i + 1}. {s.title}
                        </h2>
                        <div className="space-y-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">{s.body}</div>
                    </section>
                ))}
                <LegalLinks className="border-t border-line pt-4" />
            </article>
        </div>
    );
}

/** The two pages and a way to reach the team; under sign-in, sign-up and the sidebar. */
export function LegalLinks({ className = '' }: { className?: string }) {
    return (
        <p className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted ${className}`}>
            <Link href="/privacy" className="hover:text-ink">
                Chính sách riêng tư
            </Link>
            <Link href="/terms" className="hover:text-ink">
                Điều khoản sử dụng
            </Link>
            {LEXICA_URL && (
                <a href={`${LEXICA_URL}/feedback?from=teach`} className="hover:text-ink">
                    Liên hệ
                </a>
            )}
        </p>
    );
}
