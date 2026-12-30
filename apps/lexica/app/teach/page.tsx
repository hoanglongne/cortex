import Link from 'next/link';
import { Emblem } from '../components/brand/Emblem';
import { buttonClass } from '../components/ui';
import { SectionHero } from '../components/ui/SectionHero';
import { TEACH_URL } from '../lib/cortexConfig';

/** Old links to the teacher pages: they live in the teacher app now (apps/teach). */
export default function TeachMoved() {
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-md space-y-4">
                <SectionHero color="var(--topic-social)" title="Đã chuyển nhà" wide hint="Lớp học, giao bài và báo cáo giờ ở ứng dụng dành riêng cho giáo viên và trung tâm. Bạn vào bằng lời mời từ trung tâm hoặc từ Lexica." back={null} art={<Emblem pose="chao" className="h-24 w-24" />}>
                    {TEACH_URL && <a href={TEACH_URL} className={buttonClass('primary', 'lg', 'mt-5 w-full')}>Mở trang giáo viên</a>}
                </SectionHero>
                <Link href="/" className={buttonClass('secondary', 'md', 'w-full')}>Về Lexica</Link>
            </div>
        </div>
    );
}
