'use client';

import { useEffect, useState } from 'react';
import { useProduct } from '../lib/product-context';
import { useRows } from '../lib/data';
import { calendarWarnings, FORMAT_GUIDE } from '../lib/content';
import { FORMAT } from '../lib/labels';
import { todayISO } from '../lib/today';
import { addDays } from '../lib/week';
import type { Channel, Content, Person, Post, Quote } from '../lib/types';
import { Card, Chip, Drawer, ErrorLine, Loading, PageHeader, boxCls } from '../components/ui';
import { Board, FORMAT_FILL, FORMAT_ICON } from './Board';
import { Calendar } from './Calendar';
import { Channels } from './Channels';
import { ContentEditor } from './ContentEditor';
import { Numbers } from './Numbers';
import { Quotes } from './Quotes';
import { SetupCheck } from './SetupCheck';

const TABS = [
    { id: 'ke-hoach', label: 'Kế hoạch' },
    { id: 'lich', label: 'Lịch đăng' },
    { id: 'kenh', label: 'Kênh' },
    { id: 'so-lieu', label: 'Số liệu' },
    { id: 'loi-nguoi-hoc', label: 'Lời người học' },
    { id: 'huong-dan', label: 'Hướng dẫn' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function ContentPage() {
    const { product } = useProduct();
    const content = useRows<Content>('dash_content', product.id, { column: 'updated_at', ascending: false });
    const posts = useRows<Post>('dash_posts', product.id, { column: 'posted_at' });
    const channels = useRows<Channel>('dash_channels', product.id, { column: 'created_at' });
    const quotes = useRows<Quote>('dash_quotes', product.id, { column: 'said_at', ascending: false });
    const people = useRows<Person>('dash_people', product.id, { column: 'created_at' });
    const [tab, setTab] = useState<Tab>('ke-hoach');
    const [openId, setOpenId] = useState<string | null>(null);

    // Deep links: /noi-dung?xem=lich
    useEffect(() => {
        const x = new URLSearchParams(window.location.search).get('xem');
        if (x && TABS.some(t => t.id === x)) setTab(x as Tab);
    }, []);
    const pick = (t: Tab) => {
        setTab(t);
        const url = new URL(window.location.href);
        url.searchParams.set('xem', t);
        window.history.replaceState(null, '', url);
    };

    const error = content.error || posts.error || channels.error || quotes.error || people.error;
    if (!content.rows || !posts.rows || !channels.rows || !quotes.rows || !people.rows) return error ? <ErrorLine text={error} /> : <Loading />;

    const reload = () => {
        content.reload();
        posts.reload();
        channels.reload();
        quotes.reload();
    };
    const today = todayISO();
    const warnings = calendarWarnings(posts.rows, content.rows, channels.rows, today);
    const open = openId ? content.rows.find(c => c.id === openId) : undefined;
    const pillars = [...new Set(content.rows.map(c => c.pillar).filter((x): x is string => !!x))].sort();
    const n = (s: Content['status']) => content.rows!.filter(c => c.status === s).length;
    const week = posts.rows.filter(p => p.status === 'len_lich' && p.posted_at >= today && p.posted_at <= addDays(today, 6)).length;
    const noNumbers = warnings.filter(w => w.kind === 'chua_ghi_so').length;

    return (
        <div className="space-y-5">
            <PageHeader title="Nội dung" desc="Từ ý tưởng tới bài đã đăng và số đo, cho cả bài viết, ảnh, video ngắn và video dài. Bạn tự đăng; dashboard chỉ lên kế hoạch và ghi lại." />

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(
                    [
                        ['Ý tưởng', n('y_tuong'), 'bg-surface', 'ke-hoach'],
                        ['Đang làm', n('dang_lam'), 'bg-sky', 'ke-hoach'],
                        ['Chờ bạn duyệt', n('cho_duyet'), 'bg-pink', 'ke-hoach'],
                        ['Lịch 7 ngày tới', week, 'bg-lime', 'lich'],
                        ['Chưa ghi số', noNumbers, noNumbers ? 'bg-peach' : 'bg-surface', 'so-lieu'],
                    ] as [string, number, string, Tab][]
                ).map(([label, v, fill, t]) => (
                    <button key={label} onClick={() => pick(t)} className={`${boxCls} ${fill} p-3 text-left hover:-translate-y-px transition-transform`}>
                        <div className="text-3xl font-extrabold tabular-nums leading-none">{v}</div>
                        <div className="mt-1 text-xs font-bold">{label}</div>
                    </button>
                ))}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap" role="tablist">
                {TABS.map(t => (
                    <Chip key={t.id} active={tab === t.id} onClick={() => pick(t.id)} count={t.id === 'lich' && warnings.length ? warnings.length : t.id === 'kenh' ? channels.rows!.length : t.id === 'loi-nguoi-hoc' ? quotes.rows!.length : undefined}>
                        {t.label}
                    </Chip>
                ))}
            </div>

            {tab === 'ke-hoach' && <Board product={product.id} content={content.rows} posts={posts.rows} onOpen={setOpenId} onChanged={reload} />}
            {tab === 'lich' && <Calendar posts={posts.rows} content={content.rows} channels={channels.rows} warnings={warnings} onOpen={setOpenId} />}
            {tab === 'kenh' && <Channels product={product.id} channels={channels.rows} posts={posts.rows} onChanged={reload} />}
            {tab === 'so-lieu' && <Numbers product={product} posts={posts.rows} content={content.rows} channels={channels.rows} onOpen={setOpenId} onChanged={reload} />}
            {tab === 'loi-nguoi-hoc' && <Quotes product={product.id} quotes={quotes.rows} posts={posts.rows} content={content.rows} people={people.rows} onChanged={reload} />}
            {tab === 'huong-dan' && <Guide />}

            {open && (
                <Drawer size="page" title={open.title} onClose={() => setOpenId(null)}>
                    <ContentEditor
                        key={open.id}
                        content={open}
                        all={content.rows}
                        posts={posts.rows}
                        channels={channels.rows}
                        pillars={pillars}
                        onChanged={reload}
                        onOpen={setOpenId}
                        onClose={() => setOpenId(null)}
                    />
                </Drawer>
            )}
        </div>
    );
}

function Guide() {
    return (
        <div className="space-y-5">
            <Card fill="lime" title="Quy trình một nội dung">
                <ol className="text-sm space-y-1 list-decimal pl-5">
                    <li>
                        <b>Ý tưởng:</b> ghi hết vào Kế hoạch, kể cả ý dở. Nguồn: thẻ câu chêm trong app, comment, lời người học.
                    </li>
                    <li>
                        <b>Đang làm:</b> mở nội dung, tích từng bước (viết, quay, dựng, phụ đề…). Video có khung kịch bản mẫu.
                    </li>
                    <li>
                        <b>Nhờ AI viết kịch bản:</b> mở nội dung video → &quot;Nhờ AI viết kịch bản&quot;: gõ yêu cầu gốc, bấm &quot;Chép brief cho AI&quot;, dán vào AI bạn dùng (AI sẽ hỏi vài câu rồi viết), dán câu trả lời về, bấm Kiểm tra rồi &quot;Dùng kịch bản này&quot;. Xem trước ngay bên dưới; chỗ nào chưa ưng thì ghi vào &quot;Yêu cầu chỉnh sửa&quot; rồi chép brief lại. Trang không gửi gì ra ngoài. Cần chạy migration <code>0008_content_brief.sql</code> một lần để lưu yêu cầu.
                    </li>
                    <li>
                        <b>Dựng video:</b> trong kịch bản, câu tiếng Anh để trong <code>{'{ }'}</code>; thêm <code>KIỂU:</code> (tin nhắn, thư, hội thoại, sai đúng, danh sách, so sánh, các bước, hỏi đáp, số, trích dẫn, hình…) để máy vẽ cảnh, xem ảnh mẫu ở{' '}
                        <code>tools/video/catalog</code>. Thu tiếng Việt bằng Teleprompter → &quot;Thu tiếng Việt&quot; (nghỉ ~1 giây giữa các đoạn), chọn file, bấm &quot;Dựng video&quot;: GitHub dựng giúp, vài phút sau tải mp4 + phụ đề + ảnh bìa. Video quay mặt thì chạy công cụ{' '}
                        <code>tools/video</code> trên máy (hoặc gửi cho Claude). Slide giải thích viết bằng file <code>.md</code>; video giới thiệu tính năng quay thẳng từ app. Hướng dẫn: <code>tools/video/README.md</code>.
                    </li>
                    <li>
                        <b>Chờ duyệt:</b> đọc lại lần cuối, nhất là tiếng Anh. Bài Claude viết nháp luôn nằm ở đây.
                    </li>
                    <li>
                        <b>Sẵn sàng:</b> thêm lần đăng (kênh + ngày) ở phần &quot;Đăng ở đâu, khi nào&quot;. Lịch tự cảnh báo khi trùng nhóm, trùng ngày, nhóm cấm link.
                    </li>
                    <li>
                        <b>Đã đăng:</b> bấm &quot;Đã đăng hôm nay&quot;, sau 24–48 giờ ghi số. Comment đáng chú ý thì chép sang Lời người học.
                    </li>
                    <li>
                        <b>Làm lại:</b> bài nào được nhiều comment thì &quot;Tạo bản mới&quot; sang định dạng khác (bài → video ngắn → video dài).
                    </li>
                </ol>
                <p className="mt-3 text-sm">
                    Mảng nội dung có <b>3–4 giờ/tuần</b>. Một video dài tốn cả tuần đó, nên chỉ làm khi bài viết, video ngắn cùng chủ đề đã có tín hiệu.
                </p>
            </Card>

            <Card title="Cài đặt một lần để dựng video trên web">
                <ol className="text-sm space-y-1 list-decimal pl-5">
                    <li>
                        Supabase → SQL Editor: dán file <code>supabase/migrations/0006_dashboard_video_jobs.sql</code> rồi Run.
                    </li>
                    <li>
                        GitHub → Settings → Developer settings → Fine-grained tokens → Generate: chỉ chọn repo <b>cortex</b>, quyền <b>Actions: Read and write</b>. Chép token.
                    </li>
                    <li>
                        Vercel → project dashboard → Settings → Environment Variables: thêm <code>GITHUB_DISPATCH_TOKEN</code> = token vừa chép, rồi Redeploy.
                    </li>
                    <li>
                        Repo đã có secret <code>SUPABASE_URL</code> và <code>SUPABASE_SERVICE_ROLE_KEY</code> (dùng cho Lexica voices), nên không cần thêm gì ở GitHub.
                    </li>
                </ol>
                <SetupCheck />
                <p className="mt-2 text-sm text-muted">Mỗi video tốn vài phút chạy của GitHub Actions. File nằm trong bucket riêng tư dash-video; xoá lần dựng cũ để đỡ tốn chỗ.</p>
            </Card>

            <div className="grid lg:grid-cols-2 gap-5">
                {FORMAT_GUIDE.map(g => {
                    const Icon = FORMAT_ICON[g.format];
                    return (
                        <section key={g.format} className={`${boxCls} bg-surface overflow-hidden`}>
                            <div className={`px-4 py-3 border-b-2 border-ink flex items-center gap-2 ${FORMAT_FILL[g.format]}`}>
                                <Icon className="w-5 h-5" />
                                <h3 className="text-lg font-extrabold">{FORMAT[g.format]}</h3>
                                <span className="ml-auto text-xs font-bold">{g.time}</span>
                            </div>
                            <div className="p-4 text-sm space-y-2">
                                <p>
                                    <b>Đăng ở:</b> {g.where}
                                </p>
                                <p>
                                    <b>Khổ:</b> {g.size} · <b>Độ dài:</b> {g.length}
                                </p>
                                <div>
                                    <b>Khung:</b>
                                    <ol className="list-decimal pl-5 mt-0.5 space-y-0.5">
                                        {g.structure.map(s => (
                                            <li key={s}>{s}</li>
                                        ))}
                                    </ol>
                                </div>
                                <div>
                                    <b>Lưu ý:</b>
                                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                                        {g.tips.map(s => (
                                            <li key={s}>{s}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </section>
                    );
                })}
            </div>
            <p className="text-xs text-muted">
                Độ dài, khổ, thời gian ở trên là kinh nghiệm chung, chưa đo trên Lexica (độ tin cậy thấp). Khi mỗi định dạng có ~15 lần đăng, xem tab Số liệu rồi sửa lại theo số của mình.
            </p>
        </div>
    );
}
