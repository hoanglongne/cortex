'use client';

import { apiUrl } from '../lib/apiBase';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { DialControls, DialParagraph, DialSheet, useDialParagraphs, useDialRank, useDialSeen, useDialSheet } from '../components/DialText';
import DialDemo from './DialDemo';
import DialMission from './DialMission';
import { useLexicaStore } from '../store/lexicaStore';
import { INTENSITY } from '../lib/dial/prefs';
import DialCheck from '../components/DialCheck';
import { useDialPrefs } from '../lib/dial/level';
import { capture } from '../lib/productAnalytics';
import { markBlendTried } from '../lib/dial/seen';
import { TOPIC_BLOCK } from '../lib/brand';
import { SectionHero } from '../components/ui/SectionHero';
import { allowedUrl, firstUrl, DIAL_SITES } from '../lib/dial/extract';

const SAMPLE = `Sau nhiều tháng chuẩn bị, công ty quyết định triển khai phương án mới vì nó khả thi và tiết kiệm chi phí. Ban giám đốc thừa nhận kế hoạch cũ thiếu minh bạch và không mang lại lợi ích như mong đợi.
Theo các chuyên gia, việc duy trì chất lượng dịch vụ là điều cần thiết. Nhân viên được khuyến khích chủ động đề xuất ý tưởng, kể cả những cách tiếp cận đầy thách thức.
Tuy vậy, một số người vẫn lo lắng rằng thay đổi toàn diện sẽ gây tác động tiêu cực đến khách hàng trong ngắn hạn.`;

const ERRORS: Record<string, string> = {
    site: 'Trang này chưa được hỗ trợ. Hãy sao chép phần chữ của bài rồi dán vào đây.',
    limit: 'Bạn đã mở quá nhiều bài trong giờ này. Thử lại sau nhé.',
    empty: 'Không tìm thấy nội dung bài ở link này. Hãy dán phần chữ vào đây.',
    fetch: 'Không tải được bài. Kiểm tra mạng hoặc dán phần chữ vào đây.',
    size: 'Trang quá lớn để tải.',
};

interface Article { title: string; paragraphs: string[]; url?: string }

/** Blend reader: paste text or a news link (or share one to Lexica on Android). */
export default function DialReader() {
    const [input, setInput] = useState('');
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const learned = useLexicaStore((s) => s.learnedWords.size);
    const [prefs, setPrefs] = useDialPrefs(learned);
    const sheet = useDialSheet();

    // Where people come from, and whether they try it (issue #221); `blend_tried` is sent once per device
    useEffect(() => {
        const from = new URLSearchParams(location.search).get('from');
        capture('blend_open', { from: from === 'home' || from === 'practice' || from === 'guide' ? from : 'other' });
    }, []);
    const tried = useCallback((how: 'demo' | 'article') => {
        if (markBlendTried()) capture('blend_tried', { how });
    }, []);

    // Words due for review first, then the learner's other words.
    const priority = useDialRank();

    const open = useCallback(async (raw: string) => {
        setError(null);
        const link = firstUrl(raw);
        const onlyLink = link && raw.trim().length - link.length < 40;
        if (link && onlyLink) {
            if (!allowedUrl(link)) { setError(ERRORS.site); return; }
            setLoading(true);
            try {
                const res = await fetch(apiUrl(`/api/dial/article?url=${encodeURIComponent(link)}`));
                const body = await res.json();
                if (!res.ok) { setError(ERRORS[body.error] ?? ERRORS.fetch); return; }
                setArticle(body);
                tried('article');
            } catch {
                setError(ERRORS.fetch);
            } finally {
                setLoading(false);
            }
            return;
        }
        const paragraphs = raw.split(/\n+/).map((p) => p.trim()).filter(Boolean);
        if (paragraphs.length) { setArticle({ title: '', paragraphs }); tried('article'); }
    }, [tried]);

    // Shared to Lexica (Android share sheet → manifest share_target → ?url=&text=).
    useEffect(() => {
        const q = new URLSearchParams(location.search);
        const shared = q.get('url') || q.get('text') || '';
        if (!shared) return;
        history.replaceState(null, '', '/blend');
        const t = setTimeout(() => {
            setInput(shared);
            void open(shared);
        }, 0);
        return () => clearTimeout(t);
    }, [open]);

    const paras = useMemo(() => article?.paragraphs ?? [], [article]);
    const dial = useDialParagraphs(paras, INTENSITY[prefs.intensity].share, priority, INTENSITY[prefs.intensity].cap, sheet.hidden);
    const articleRef = useRef<HTMLElement>(null);
    useDialSeen(articleRef, !!article);

    return (
        <main className="min-h-dvh bg-bg text-ink px-4 py-5 max-w-2xl mx-auto pb-40">
            {article && (
                <div className="flex items-center gap-3 mb-4">
                    <Link href="/" aria-label="Về trang chủ" className="p-2 -ml-2 text-muted hover:text-ink"><ArrowLeft className="w-5 h-5" /></Link>
                    <h1 className="text-lg font-semibold">Blend</h1>
                </div>
            )}
            {!article ? (
                <section className="space-y-4">
                    <SectionHero
                        color={TOPIC_BLOCK.social}
                        title="Blend"
                        fallback="/"
                        hint={<>Đọc tiếng Việt, gặp từ bạn đang học ngay trong câu: đặt <mark className="rounded-[7px] border-2 border-[var(--on-block)] bg-accent px-1 font-bold text-on-accent">deposit</mark> tiền nhà. Đang thử nghiệm.</>}
                    >
                    <textarea
                        aria-label="Link bài báo hoặc đoạn tiếng Việt"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="https://vnexpress.net/… hoặc dán đoạn văn"
                        className="mt-4 h-36 w-full rounded-2xl border-2 border-[var(--on-block)] bg-white p-3 text-base leading-relaxed text-[var(--on-block)] placeholder:text-[#6A665B] focus:outline-none focus:ring-2 focus:ring-[var(--on-block)]"
                    />
                    {error && <p role="alert" className="mt-2 rounded-xl border-2 border-[var(--on-block)] bg-white px-3 py-2 text-sm font-bold">{error}</p>}
                    <div className="mt-2 flex gap-2">
                        <button onClick={() => void open(input)} disabled={!input.trim() || loading} className="lx-hard lx-press flex-1 rounded-xl bg-accent text-on-accent font-extrabold py-3 disabled:bg-white disabled:opacity-60 flex items-center justify-center gap-2">
                            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Đọc
                        </button>
                        <button onClick={() => setInput(SAMPLE)} className="lx-press rounded-xl border-2 border-[var(--on-block)] bg-white px-4 text-sm font-bold">Đoạn mẫu</button>
                    </div>
                    </SectionHero>
                    <DialMission />
                    <DialCheck />
                    <DialDemo text={SAMPLE} prefs={prefs} onChange={(p) => { setPrefs(p); tried('demo'); }} />
                    <Link href="/browse" className="lx-soft flex items-center justify-between gap-3 rounded-[18px] bg-surface p-4 font-bold">
                        Lướt Facebook, Threads với Blend (trong app) <span aria-hidden>→</span>
                    </Link>
                    <details className="text-sm text-muted">
                        <summary className="cursor-pointer">Link từ những trang nào?</summary>
                        <p className="mt-1">{DIAL_SITES.join(', ')}. Trên Android, bấm Chia sẻ trong trình duyệt hoặc app báo rồi chọn Lexica.</p>
                    </details>
                </section>
            ) : (
                <section>
                    <div className="sticky top-0 z-10 bg-bg/95 backdrop-blur py-3 mb-3 border-b border-line">
                        <DialControls intensity={prefs.intensity} mode={prefs.mode} onChange={setPrefs} total={dial.total} />
                        <div className="mt-2 flex items-center justify-between text-xs">
                            {article.url ? (
                                <a href={article.url} target="_blank" rel="noreferrer" className="text-muted flex items-center gap-1 truncate"><ExternalLink className="w-3 h-3" /> {new URL(article.url).hostname}</a>
                            ) : <span />}
                            <button onClick={() => { setArticle(null); sheet.close(); }} className="text-ink-2 underline shrink-0">Đổi bài khác</button>
                        </div>
                    </div>
                    {article.title && <h2 className="text-xl font-semibold mb-3">{article.title}</h2>}
                    <article ref={articleRef} className="space-y-4 text-[17px] leading-[1.75]">
                        {paras.map((p, i) => (
                            <p key={i}><DialParagraph text={p} hits={dial.hits[i]} shown={dial.shown[i]} onOpen={sheet.setOpen} mode={prefs.mode} /></p>
                        ))}
                    </article>
                    {article.url && <p className="mt-6 text-xs text-subtle">Nội dung thuộc về trang gốc. Lexica không lưu bài này.</p>}
                </section>
            )}
            <DialSheet hit={sheet.open} onClose={sheet.close} effect={sheet.effect} onKnown={sheet.onKnown} onVote={sheet.onVote} />
        </main>
    );
}
