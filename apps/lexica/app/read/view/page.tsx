'use client';

import { Emblem } from '../../components/brand/Emblem';
import Link from 'next/link';
import { buttonClass } from '../../components/ui';
import { SectionHero } from '../../components/ui/SectionHero';
import { TOPIC_BLOCK } from '../../lib/brand';
import { getPassage, useContentVersion } from '../../lib/content/repository';
import PassageReader from '../../components/PassageReader';
import { QueryPage, useQueryParam } from '../../lib/useQueryParam';

export default function ReadRoute() {
    return <QueryPage><ReadPassagePage /></QueryPage>;
}

function ReadPassagePage() {
    const id = useQueryParam('id');
    useContentVersion();
    const passage = getPassage(id);

    if (!passage) {
        return (
            <div className="min-h-screen bg-bg px-4 py-6">
                <div className="mx-auto max-w-2xl">
                    <SectionHero color={TOPIC_BLOCK.life} title="Lạc mất bài" wide back="Đọc" fallback="/read" hint="Không tìm thấy đoạn văn này." art={<Emblem pose="nghi" className="h-24 w-24" />}>
                        <Link href="/read" className={buttonClass('primary', 'lg', 'mt-4 w-full')}>
                            Xem các đoạn khác
                        </Link>
                    </SectionHero>
                </div>
            </div>
        );
    }
    return <PassageReader key={passage.id} passage={passage} />;
}
