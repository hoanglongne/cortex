/**
 * Chợ Đêm's guests (docs/LEXICA_GAMES_DESIGN.md, 2.8): the hard customer at the
 * end of a night can be someone with a trick of their own, each built from one of
 * the older games' questions. Pure, unit tested.
 */
import type { Guest, GuestMode } from './market';
import { BOSS_ASKS } from './market';
import { clozeRounds, liarRounds, listenRounds, shuffle, upgradeRounds, type Choice, type GameCard, type Rand } from './rounds';

export const GUESTS: Record<GuestMode, { name: string; line: string }> = {
    liar: { name: 'Tay buôn hàng giả', line: 'Bốn món này anh nhập tận xưởng đó em. Mà khoan, có một món dỏm. Chỉ ra thì anh trả tiền.' },
    cloze: { name: 'Nhà báo', line: 'Bài của tôi mất một chữ, sắp lên khuôn rồi. Chữ gì điền vô đây?' },
    upgrade: { name: 'Sếp Tây', line: 'My report sounds too casual. Give me the most formal way to say it.' },
    listen: { name: 'Khách gọi điện', line: 'Alo, bên này ồn quá, em nghe kỹ giùm chị nha. Lấy đúng món chị vừa nói đó.' },
};
/** Questions kept ready: some of the cards will be sold before the guest comes. */
const READY = 8;

/**
 * Who ends the night: one of the guests the stall can serve, or null for the hard
 * customer who has you type from memory. Typing teaches the most, so that one keeps
 * coming about one night in three however many guests there are.
 */
export function guestFor(stock: readonly GameCard[], bank: readonly GameCard[], sentences: readonly string[], rand: Rand = Math.random): Guest | null {
    const make: Record<GuestMode, () => Choice[]> = {
        liar: () => liarRounds(stock, bank, READY, rand),
        cloze: () => clozeRounds(stock, bank, sentences, READY, rand),
        upgrade: () => upgradeRounds(stock, READY, rand),
        listen: () => listenRounds(stock, bank, READY, rand),
    };
    if (rand() < 0.35) return null;
    for (const mode of shuffle(Object.keys(GUESTS) as GuestMode[], rand)) {
        const rounds = make[mode]();
        // Fewer than this and too few would be left by the end of the night.
        if (rounds.length >= BOSS_ASKS + 2) return { mode, ...GUESTS[mode], rounds };
    }
    return null;
}
