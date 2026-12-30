'use client';

import { apiUrl } from '../lib/apiBase';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ClipboardPaste, ExternalLink, Loader2, SlidersHorizontal } from 'lucide-react';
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
import { DIAL_SITES, readIncoming } from '../lib/dial/extract';
import { markRead, type Read } from '../lib/dial/reads';
import { useReads } from './useReads';
import ReadList from './ReadList';
import BlendOnPhone from './BlendOnPhone';

const SAMPLE = `Sau nhiều tháng chuẩn bị, công ty quyết định triển khai phương án mới vì nó khả thi và tiết kiệm chi phí. Ban giám đốc thừa nhận kế hoạch cũ thiếu minh bạch và không mang lại lợi ích như mong đợi.
Theo các chuyên gia, việc duy trì chất lượng dịch vụ là điều cần thiết. Nhân viên được khuyến khích chủ động đề xuất ý tưởng, kể cả những cách tiếp cận đầy thách thức.
Tuy vậy, một số người vẫn lo lắng rằng thay đổi toàn diện sẽ gây tác động tiêu cực đến khách hàng trong ngắn hạn.`;

/** The same for Giao tiếp: a story someone tells, with phrases in it. */
const TALK_SAMPLE = `Mình hết tiền rồi. Hôm nọ mình lỡ vung tay mua đôi giày, đã vậy xe còn chết máy. Thôi thì cuối tuần này ở nhà ngủ nướng, từ giờ trở đi mình sẽ giảm bớt trà sữa.
Đột nhiên Vy gọi: "Bữa này mình mời!" Mười phút sau mình có mặt ở quán, ăn thả ga. Hoá ra Vy vừa được duyệt dự án.`;

const ERRORS: Record<string, string> = {
    site: 'Trang này chưa được hỗ trợ. Hãy sao chép phần chữ của bài rồi dán vào đây.',
    limit: 'Bạn đã mở quá nhiều bài trong giờ này. Thử lại sau nhé.',
    empty: 'Không tìm thấy nội dung bài ở link này. Hãy dán phần chữ vào đây.',
    fetch: 'Không tải được bài. Kiểm tra mạng hoặc dán phần chữ vào đây.',
    size: 'Trang quá lớn để tải.',
    clipboard: 'Chưa có gì để dán. Hãy sao chép link bài báo trước, hoặc giữ ngón tay trong ô rồi chọn Dán.',
};

/** How a text got here; sent with `blend_read_open`, never the text or its address. */
type How = 'share' | 'paste' | 'typed' | 'pick';
interface Article { title: string; paragraphs: string[]; url?: string; readId?: string }

/** Blend reader: pick a ready text, paste one or a news link, or share a link to Lexica (Android, issue #222). */
export default function DialReader() {
    const [input, setInput] = useState('');
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const learned = useLexicaStore((s) => s.learnedWords.size);
    const talk = useLexicaStore((s) => s.path?.branch === 'talk');
    const sample = talk ? TALK_SAMPLE : SAMPLE;
    const [prefs, setPrefs] = useDialPrefs(learned);
    const sheet = useDialSheet();
    const box = useRef<HTMLTextAreaElement>(null);
    /** The amount and display controls, folded away while reading: on a phone they cover a fifth of the page. */
    const [tuning, setTuning] = useState(false);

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

    const show = useCallback((a: Article, how: How) => {
        setArticle(a);
        setTuning(false);
        window.scrollTo(0, 0);
        tried('article');
        capture('blend_read_open', { how });
    }, [tried]);

    const open = useCallback(async (raw: string, how: How) => {
        setError(null);
        const got = readIncoming(raw);
        if (!got) return;
        if (got.kind === 'site') { setError(ERRORS.site); return; }
        if (got.kind === 'text') {
            show({ title: '', paragraphs: got.text.split(/\n+/).map((p) => p.trim()).filter(Boolean) }, how);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(apiUrl(`/api/dial/article?url=${encodeURIComponent(got.url)}`));
            const body = await res.json();
            if (!res.ok) { setError(ERRORS[body.error] ?? ERRORS.fetch); return; }
            show(body, how);
        } catch {
            setError(ERRORS.fetch);
        } finally {
            setLoading(false);
        }
    }, [show]);

    /** One tap from "link copied" to reading. The browser may ask first, or refuse. */
    const pasteAndRead = async () => {
        let text = '';
        try { text = await navigator.clipboard.readText(); } catch { /* refused, or no clipboard here */ }
        if (!text.trim()) { setError(ERRORS.clipboard); box.current?.focus(); return; }
        setInput(text);
        await open(text, 'paste');
    };

    const reads = useReads();
    const [done, setDone] = useState<ReadonlySet<string>>(new Set());
    const pick = (r: Read) => {
        setError(null);
        sheet.close();
        markRead(r.id);
        setDone((d) => new Set([...d, r.id]));
        show({ title: r.title, paragraphs: r.paragraphs, readId: r.id }, 'pick');
    };

    // Shared to Lexica (Android share sheet → manifest share_target → ?url=&text=).
    useEffect(() => {
        const q = new URLSearchParams(location.search);
        const shared = q.get('url') || q.get('text') || '';
        if (!shared) return;
        const t = setTimeout(() => {
            // Only once it is taken: an effect that is run twice (React in development) must still find it.
            history.replaceState(null, '', '/blend');
            setInput(shared);
            void open(shared, 'share');
        }, 0);
        return () => clearTimeout(t);
    }, [open]);

    const paras = useMemo(() => article?.paragraphs ?? [], [article]);
    const dial = useDialParagraphs(paras, INTENSITY[prefs.intensity].share, priority, INTENSITY[prefs.intensity].cap, sheet.hidden);
    const shownCount = dial.shown.flat().filter(Boolean).length;
    const next = reads.find((x) => !done.has(x.id));
    const articleRef = useRef<HTMLElement>(null);
    useDialSeen(articleRef, !!article);

    return (
        <main className="min-h-dvh bg-bg text-ink px-4 py-5 max-w-2xl mx-auto pb-40">
            {!article ? (
                <section className="space-y-4">
                    <SectionHero
                        color={TOPIC_BLOCK.social}
                        title="Blend"
                        fallback="/"
                        hint={<>Đọc tiếng Việt, gặp {talk ? 'cụm' : 'từ'} bạn đang học ngay trong câu: {talk ? 'sắp' : 'đặt'} <mark className="rounded-[7px] border-2 border-[var(--on-block)] bg-accent px-1 font-bold text-on-accent">{talk ? 'run out of' : 'deposit'}</mark> {talk ? 'cà phê' : 'tiền nhà'}. Đang thử nghiệm.</>}
                    >
                    <textarea
                        ref={box}
                        aria-label="Link bài báo hoặc đoạn tiếng Việt"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="https://vnexpress.net/… hoặc dán đoạn văn"
                        className="mt-4 h-24 w-full rounded-2xl border-2 border-[var(--on-block)] bg-white p-3 text-base leading-relaxed text-[var(--on-block)] placeholder:text-[#6A665B] focus:outline-none focus:ring-2 focus:ring-[var(--on-block)]"
                    />
                    {error && <p role="alert" className="mt-2 rounded-xl border-2 border-[var(--on-block)] bg-white px-3 py-2 text-sm font-bold">{error}</p>}
                    <div className="mt-2 flex gap-2">
                        {input.trim() ? (
                            <button onClick={() => void open(input, 'typed')} disabled={loading} className="lx-hard lx-press flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-accent font-extrabold text-on-accent disabled:opacity-60">
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Đọc
                            </button>
                        ) : (
                            <button onClick={() => void pasteAndRead()} disabled={loading} className="lx-hard lx-press flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-accent font-extrabold text-on-accent disabled:opacity-60">
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardPaste className="h-5 w-5" />} Dán và đọc
                            </button>
                        )}
                        <button onClick={() => setInput(sample)} className="lx-press rounded-xl border-2 border-[var(--on-block)] bg-white px-4 text-sm font-bold">Đoạn mẫu</button>
                    </div>
                    </SectionHero>
                    <ReadList reads={reads} onPick={pick} disabled={loading} />
                    <BlendOnPhone />
                    <DialMission />
                    <DialCheck />
                    <DialDemo text={sample} prefs={prefs} onChange={(p) => { setPrefs(p); tried('demo'); }} />
                    <details className="text-sm text-muted">
                        <summary className="cursor-pointer">Link từ những trang nào?</summary>
                        <p className="mt-1">{DIAL_SITES.join(', ')}. Trang khác thì sao chép phần chữ của bài rồi dán vào.</p>
                    </details>
                </section>
            ) : (
                <section>
                    <div className="sticky top-0 z-10 -mt-5 mb-4 border-b border-line bg-bg/95 py-1.5 backdrop-blur">
                        <div className="flex items-center gap-2 text-sm">
                            <button onClick={() => { setArticle(null); setInput(''); sheet.close(); }} aria-label="Về danh sách bài" className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center text-ink"><ArrowLeft className="w-5 h-5" /></button>
                            <span className="min-w-0 flex-1 truncate text-muted">{shownCount > 0 ? <><b className="text-ink">{shownCount} {talk ? 'chỗ' : 'từ'}</b> đã đổi, chạm để xem nghĩa</> : 'Bài này chưa có từ nào khớp'}</span>
                            <button onClick={() => setTuning((x) => !x)} aria-expanded={tuning} className="flex min-h-11 shrink-0 items-center gap-1.5 font-bold text-ink"><SlidersHorizontal className="h-4 w-4" /> Chỉnh</button>
                        </div>
                        {tuning && <div className="pb-1"><DialControls intensity={prefs.intensity} mode={prefs.mode} onChange={setPrefs} total={dial.total} /></div>}
                    </div>
                    <h1 className={article.title ? 'mb-3 text-[28px] font-extrabold leading-tight tracking-[-0.03em]' : 'sr-only'}>{article.title || 'Blend'}</h1>
                    <article ref={articleRef} className="space-y-4 text-[17px] leading-[1.75]">
                        {paras.map((p, i) => (
                            <p key={i}><DialParagraph text={p} hits={dial.hits[i]} shown={dial.shown[i]} onOpen={sheet.setOpen} mode={prefs.mode} /></p>
                        ))}
                    </article>
                    {article.url && (
                        <p className="mt-6 text-xs text-subtle">
                            Nội dung thuộc về trang gốc. Lexica không lưu bài này.{' '}
                            <a href={article.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline"><ExternalLink className="h-3 w-3" /> Xem bài gốc</a>
                        </p>
                    )}
                    <div className="mt-8 space-y-3">
                        {next && (
                            <button onClick={() => pick(next)} disabled={loading} data-testid="blend-next" className="lx-hard lx-press flex w-full items-center justify-between gap-3 rounded-[20px] p-4 text-left text-[var(--on-block)]" style={{ background: TOPIC_BLOCK.social }}>
                                <span className="min-w-0"><span className="block text-sm font-medium">Đọc tiếp</span><span className="block text-xl font-extrabold leading-tight">{next.title}</span></span>
                                <ArrowRight className="h-6 w-6 shrink-0" />
                            </button>
                        )}
                        <button onClick={() => { setArticle(null); setInput(''); sheet.close(); window.scrollTo(0, 0); }} className="min-h-11 w-full font-bold text-ink underline underline-offset-4">Chọn bài khác</button>
                    </div>
                </section>
            )}
            <DialSheet hit={sheet.open} onClose={sheet.close} effect={sheet.effect} onKnown={sheet.onKnown} onVote={sheet.onVote} />
        </main>
    );
}
