import type { Metadata } from 'next';
import BrowseClient from './BrowseClient';

export const metadata: Metadata = { title: 'Lướt (thử nghiệm) · Lexica', robots: { index: false } };

/** Blend inside Facebook and Threads, in the app's own browser tab (issue #222). Unlinked while it is tested. */
export default function BrowsePage() {
    return <BrowseClient />;
}
