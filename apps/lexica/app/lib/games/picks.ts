/**
 * "3 game hợp với bạn hôm nay" (issue #146): one challenge, one that fits the
 * learner's branch, one quick game (Chợ Đêm has its own block above them). Rotates by date so the page changes each
 * day, and is the same all day. Pure, unit tested.
 */
import type { Branch } from '../journey/path';

export type PickId = 'market' | 'boss' | 'grid' | 'rain' | 'run' | 'blitz' | 'detective' | 'liar' | 'listen' | 'cloze' | 'upgrade' | 'match' | 'spell' | 'chain' | 'dictate' | 'fill' | 'linked' | 'voice' | 'order' | 'airport';

export interface Pick { id: PickId; why: string }

const CHALLENGE: PickId[] = ['run', 'rain', 'boss', 'chain'];
const FOR_BRANCH: Record<Branch | 'none', PickId[]> = {
    cert: ['cloze', 'order', 'upgrade', 'fill', 'airport', 'dictate'],
    talk: ['voice', 'linked', 'order', 'dictate', 'airport', 'fill'],
    none: ['voice', 'dictate', 'order', 'linked', 'airport', 'fill'],
};
const QUICK: PickId[] = ['blitz', 'spell', 'rain'];

/** Day number from a local date "YYYY-MM-DD", for rotating. */
function dayIndex(date: string): number {
    const [y, m, d] = date.split('-').map(Number);
    return Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86_400_000);
}

/** `can` says whether a game is playable with the learner's words (lib/games/playable.ts); unplayable ones are never picked. */
export function todaysPicks(date: string, branch: Branch | null, dueWords: number, can: (id: PickId) => boolean = () => true): Pick[] {
    const n = dayIndex(date);
    const out: Pick[] = [];
    const add = (list: PickId[], why: string, offset = 0) => {
        for (let i = 0; i < list.length; i++) {
            const id = list[(n + offset + i) % list.length];
            if (can(id) && !out.some((p) => p.id === id)) {
                out.push({ id, why });
                return;
            }
        }
    };
    add(CHALLENGE, 'Thử thách hôm nay');
    add(FOR_BRANCH[branch ?? 'none'], branch === 'cert' ? 'Hợp hướng Chứng chỉ' : branch === 'talk' ? 'Hợp hướng Giao tiếp' : 'Đổi món');
    // Many words due: a fast game clears the most of them.
    if (dueWords >= 10) add(['blitz', 'spell'], `${dueWords} từ đến hạn ôn`);
    else add(QUICK, 'Nhanh, 1–2 phút', 1);
    return out;
}
