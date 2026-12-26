import Link from 'next/link';
import { buttonClass } from '../components/ui';

/** One duel or race in a list: who with, how it stands, and what a tap does. Lime only for the ones waiting for me. */
export default function PlayRow({ href, name, line }: { href: string; name: string; line: { text: string; action: 'play' | 'wait' | 'result' | 'none'; tone: 'accent' | 'muted' | 'warn' } }) {
    return (
        <li>
            <Link href={href} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                    <span className="block truncate font-extrabold text-ink">{name}</span>
                    <span className={`block text-sm leading-snug ${line.tone === 'muted' ? 'text-muted' : 'font-bold text-ink'}`} data-prose>{line.text}</span>
                </span>
                <span className={buttonClass(line.action === 'play' ? 'primary' : 'secondary', 'sm', 'shrink-0')}>
                    {line.action === 'play' ? 'Chơi' : line.action === 'result' ? 'Kết quả' : line.action === 'wait' ? 'Xem' : 'Mở'}
                </span>
            </Link>
        </li>
    );
}
