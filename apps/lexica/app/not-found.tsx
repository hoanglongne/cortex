import Link from 'next/link';
import { Emblem } from './components/brand/Emblem';
import { SectionHero } from './components/ui/SectionHero';
import { buttonClass } from './components/ui';

/** An address that does not exist (an old link, a typo). */
export default function NotFound() {
    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl">
                <SectionHero color="var(--topic-money)" title="Lạc đường" hint="Trang này không có, hoặc link đã cũ." back={null} art={<Emblem pose="sai" className="h-20 w-20" />}>
                    <Link href="/" className={buttonClass('primary', 'lg', 'mt-4 w-full')}>Về Hôm nay</Link>
                </SectionHero>
            </div>
        </div>
    );
}
