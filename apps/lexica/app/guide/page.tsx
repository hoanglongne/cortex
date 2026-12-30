'use client';

import Link from 'next/link';
import { BookOpen, CalendarCheck, ChevronRight, Footprints, LayoutGrid, Mic, PenLine, RotateCcw, Route, ScanSearch, School, Swords, TrendingUp, Users, Headphones } from 'lucide-react';
import { Emblem } from '../components/brand/Emblem';
import StepList from '../components/StepList';
import { BlockSection } from '../components/ui/BlockSection';
import { SectionHero } from '../components/ui/SectionHero';
import { SectionTitle } from '../components/ui';
import { TOPIC_BLOCK } from '../lib/brand';

const GROUPS: { title: string; sub: string; color: string; items: { href: string; icon: React.ReactNode; title: string; text: string }[] }[] = [
    {
        title: 'Mỗi ngày',
        color: TOPIC_BLOCK.money,
        sub: 'Mười lăm phút là đủ. App tự xếp việc nào trước.',
        items: [
            { href: '/', icon: <CalendarCheck className="h-5 w-5" />, title: 'Hôm nay', text: 'Phiên học trong ngày: từ mới, từ đến hạn ôn, một chút nói và đọc. Làm hết là giữ được chuỗi ngày.' },
            { href: '/review', icon: <RotateCcw className="h-5 w-5" />, title: 'Ôn tập', text: 'Từ đến hạn hiện đúng lúc sắp quên. Nhớ lại đúng ở hai ngày cách nhau là từ lên Nhớ.' },
            { href: '/path', icon: <Route className="h-5 w-5" />, title: 'Lộ trình', text: '30 ngày có mục tiêu, có trạm dừng để xem mình đi được bao xa.' },
        ],
    },
    {
        title: 'Luyện thêm',
        color: TOPIC_BLOCK.food,
        sub: 'Khi có thêm thời gian, hoặc muốn luyện riêng một kỹ năng.',
        items: [
            { href: '/read', icon: <BookOpen className="h-5 w-5" />, title: 'Đọc', text: 'Đoạn văn ngắn có từ bạn đang học. Nhận ra từ trong đoạn là từ lên Gặp.' },
            { href: '/listen', icon: <Headphones className="h-5 w-5" />, title: 'Nghe', text: 'Tin nhắn thoại, khách gọi món, loa sân bay: nghe rồi làm theo.' },
            { href: '/speak', icon: <Mic className="h-5 w-5" />, title: 'Luyện nói', text: 'Nghe, nói, xem máy nghe được gì. Máy nghe rõ là từ lên Dùng.' },
            { href: '/journal', icon: <PenLine className="h-5 w-5" />, title: 'Một câu hôm nay', text: 'Trả lời một câu hỏi về ngày của bạn bằng từ vừa học. Chọn độ sâu, đổi câu hỏi tuỳ ý.' },
            { href: '/review?hard=1', icon: <Swords className="h-5 w-5" />, title: 'Từ khó', text: 'Những từ bạn hay quên, luyện riêng vài phút.' },
            { href: '/', icon: <TrendingUp className="h-5 w-5" />, title: 'Drop', text: 'Bộ thẻ theo trend của tuần, chỉ mở trong vài ngày.' },
        ],
    },
    {
        title: 'Ra ngoài đời',
        color: TOPIC_BLOCK.social,
        sub: 'Từ chỉ thật sự là của bạn khi bạn gặp và dùng nó ngoài app.',
        items: [
            { href: '/spot', icon: <ScanSearch className="h-5 w-5" />, title: 'Bắt gặp', text: 'Dán đoạn bạn đọc được để tìm từ đã học, săn 5 từ mỗi tuần, xem bộ sưu tập và nơi bạn hay gặp từ.' },
            { href: '/', icon: <Footprints className="h-5 w-5" />, title: 'Hẹn dùng ngoài đời', text: 'Cuối phiên Hôm nay, chọn một từ để thử trong tin nhắn, email hay cuộc trò chuyện. Hôm sau app hỏi bạn dùng được chưa.' },
        ],
    },
    {
        title: 'Cùng người khác',
        color: TOPIC_BLOCK.people,
        sub: '',
        items: [
            { href: '/learned?view=album', icon: <LayoutGrid className="h-5 w-5" />, title: 'Album', text: 'Mỗi từ là một thẻ sưu tầm theo chủ đề. Ôn đúng đủ lần thì đúc được ấn bản đẹp hơn.' },
            { href: '/class', icon: <School className="h-5 w-5" />, title: 'Lớp học', text: 'Vào lớp bằng link của giáo viên, học bài được giao. Giáo viên chỉ thấy tên bạn, bốn con số Hiểu, Nhớ, Gặp, Dùng, và số lần sai theo từng nhóm âm.' },
            { href: '/buddy', icon: <Users className="h-5 w-5" />, title: 'Bạn học', text: 'Học cùng một người bạn, giữ chuỗi ngày chung.' },
        ],
    },
];

/** "Lexica có gì": every part of the app on one page, in the order a learner meets them. */
export default function GuidePage() {
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-2xl space-y-6">
                <SectionHero color={TOPIC_BLOCK.study} title="Lexica có gì" wide hint="Mỗi từ của bạn đi qua bốn bước. Mọi thứ trong app là để đưa từ lên bước kế." fallback="/me" art={<Emblem pose="chao" className="h-28 w-28" />} />

                <section>
                    <SectionTitle className="px-1">Bốn bước của một từ</SectionTitle>
                    <StepList counts={{ hieu: 1, nho: 2, gap: 3, dung: 4 }} />
                    <p className="mt-3 px-1 text-[15px] leading-snug text-muted">
                        Sau bốn bước là <b className="text-ink">Đời</b>: bạn dùng từ thật trong tin nhắn, email hay câu nói của mình.
                    </p>
                </section>

                {GROUPS.map((g) => (
                    <BlockSection key={g.title} color={g.color} title={g.title} bodyClassName="">
                        {g.sub && <p className="border-b-[1.5px] border-line px-4 py-3 text-[15px] leading-snug text-muted">{g.sub}</p>}
                        <ul className="divide-y-[1.5px] divide-line">
                            {g.items.map((it) => (
                                <li key={it.title}>
                                    <Link href={it.href} className="flex items-center gap-3 px-4 py-3.5 active:bg-surface-2">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-2 border-[var(--outline)] text-[var(--on-block)]" style={{ background: g.color }}>{it.icon}</span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{it.title}</span>
                                            <span className="mt-0.5 block text-sm leading-snug text-muted" data-prose>{it.text}</span>
                                        </span>
                                        <ChevronRight className="h-5 w-5 shrink-0 text-ink" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </BlockSection>
                ))}
                <p className="text-xs leading-relaxed text-muted">
                    Nguồn danh sách từ: NGSL và NAWL (Browne, Culligan &amp; Phillips, 2013; newgeneralservicelist.com, CC BY-SA 4.0), dùng để chọn từ nào có thẻ. Phiên âm Anh (RP) từ Wiktionary (CC BY-SA). Nội dung từng thẻ do Lexica tự viết.
                </p>
            </div>
        </div>
    );
}
