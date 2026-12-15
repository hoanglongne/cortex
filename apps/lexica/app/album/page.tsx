'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Album now lives inside "Từ của tôi" (issue #211). Old links and bookmarks land here and move on. */
export default function AlbumRedirect() {
    const router = useRouter();
    useEffect(() => router.replace('/learned?view=album'), [router]);
    return null;
}
