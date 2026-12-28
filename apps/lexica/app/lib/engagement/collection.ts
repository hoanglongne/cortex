import type { ContentCard } from '../content/pack';
import type { UserCardProgress } from '../eloAlgorithm';

/**
 * Album sets (docs/LEXICA_ENGAGEMENT_SPEC.md §2.1, §2.4). Every word is a
 * collectible card; sets are either a topic (permanent) or a Trend Drop
 * season (new cards only learnable while the drop is live).
 */

export type TopicId = 'money' | 'work' | 'love' | 'study' | 'social' | 'food' | 'people' | 'life';

/**
 * Words and phrases that put a sentence in a topic. Matched as whole words
 * (see topicOf), so "giá" never matches inside "giáo viên". First topic wins.
 */
const TOPIC_WORDS: Record<Exclude<TopicId, 'life'>, string> = {
    money: 'lương|tiền|bill|giá|mua|sale|ví|nợ|tiêu|ngân hàng|shopee|đầu tư|tiết kiệm|crypto|chứng khoán|giàu|nghèo|trả góp|voucher',
    work: 'sếp|deadline|họp|công ty|đồng nghiệp|kpi|công việc|văn phòng|dự án|khách hàng|phỏng vấn|tăng ca|ot|nghỉ việc|startup|thực tập',
    love: 'crush|người yêu|hẹn hò|ny|tình|yêu|chia tay|tỏ tình|thả thính|ghen|độc thân|vợ|chồng|cưới',
    study: 'thi|học|ielts|tiếng anh|trường|bài|giáo viên|thầy|cô giáo|điểm|đại học|sinh viên|luận|môn|lớp',
    social: 'story|posts?|likes?|follow|tiktok|facebook|mạng|insta|instagram|trends?|viral|comments?|livestream|idol|youtube|reels|threads|group',
    food: 'ăn|uống|trà sữa|quán|cơm|cafe|cà phê|bún|phở|nhậu|bia|đồ ăn|nấu',
    people: 'bạn thân|mẹ|bố|ba (?:mẹ|má|tôi|mình|em)|(?:chú|cô|bác|nhà) ba|gia đình|anh|chị|em|hàng xóm|đứa bạn|tụi bạn|họ hàng',
};

/** Phrases that contain a topic word but mean something else ("yêu cầu" is not about love). Taken out before matching. */
const NOT_A_TOPIC =
    'đánh giá|băng giá|giá trị|mục tiêu|tiêu (?:chí|đề|cực|chuẩn)|ví dụ|yêu cầu|cố tình|tình (?:trạng|huống|tiết|nguyện|hình|cờ)|(?:thị|môi|công|quảng|hội) trường|(?:cao|thời|quan|ưu|nhược|địa|đặc) điểm|(?:kết|bình) luận|tính mạng|nước anh|trẻ em';

/** A whole-word matcher that knows Vietnamese letters (\b knows only ASCII). No lookbehind: older Safari cannot parse it. */
const whole = (words: string, flags: string) => new RegExp(`(^|[^\\p{L}])(?:${words})(?!\\p{L})`, flags);

const topic = (id: Exclude<TopicId, 'life'>, label: string) => ({ id, label, pattern: whole(TOPIC_WORDS[id], 'iu') });

export const TOPICS: { id: TopicId; label: string; pattern: RegExp | null }[] = [
    topic('money', 'Tiền bạc'),
    topic('work', 'Công sở'),
    topic('love', 'Hẹn hò'),
    topic('study', 'Học hành'),
    topic('social', 'Mạng xã hội'),
    topic('food', 'Ăn uống'),
    topic('people', 'Bạn bè & nhà'),
    { id: 'life', label: 'Đời sống', pattern: null },
];

const MISLEADING = whole(NOT_A_TOPIC, 'giu');

/** Largest set size; bigger topics are split into parts by difficulty. */
export const MAX_SET_SIZE = 36;

export interface CollectionSet {
    id: string;
    label: string;
    kind: 'topic' | 'season';
    cardIds: string[];
    /** Season sets: when new cards stop being learnable. */
    expiresAt?: string;
}

export function topicOf(card: Pick<ContentCard, 'scenario'>): TopicId {
    const text = (card.scenario ?? '').normalize('NFC').replace(MISLEADING, '$1 ');
    return TOPICS.find((t) => t.pattern?.test(text))?.id ?? 'life';
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function splitEvenly<T>(items: T[], max: number): T[][] {
    const parts = Math.max(1, Math.ceil(items.length / max));
    const size = Math.ceil(items.length / parts);
    return Array.from({ length: parts }, (_, i) => items.slice(i * size, (i + 1) * size)).filter((p) => p.length);
}

/** Builds every set from the cards currently in content. Stable for the same cards. */
export function buildSets(cards: readonly ContentCard[], dropTitles: Record<string, string> = {}): CollectionSet[] {
    const byTopic = new Map<TopicId, ContentCard[]>();
    const bySeason = new Map<string, { label: string; expiresAt?: string; cards: ContentCard[] }>();

    const seen = new Set<string>();
    for (const card of cards) {
        // Core data repeats a few cards verbatim; one album slot per id.
        if (seen.has(card.id)) continue;
        seen.add(card.id);
        if (card.trend) {
            const key = card.trend.dropId ?? 'trend';
            const season = bySeason.get(key) ?? { label: card.trend.dropId ? (dropTitles[card.trend.dropId] ?? `Mùa ${card.trend.dropId}`) : 'Trend', expiresAt: card.trend.expiresAt, cards: [] };
            season.cards.push(card);
            bySeason.set(key, season);
            continue;
        }
        const topic = topicOf(card);
        byTopic.set(topic, [...(byTopic.get(topic) ?? []), card]);
    }

    const sets: CollectionSet[] = [];
    for (const topic of TOPICS) {
        const list = (byTopic.get(topic.id) ?? []).slice().sort((a, b) => a.elo - b.elo || a.id.localeCompare(b.id));
        const parts = splitEvenly(list, MAX_SET_SIZE);
        parts.forEach((part, i) => {
            sets.push({
                id: parts.length > 1 ? `${topic.id}-${i + 1}` : topic.id,
                label: parts.length > 1 ? `${topic.label} ${ROMAN[i] ?? i + 1}` : topic.label,
                kind: 'topic',
                cardIds: part.map((c) => c.id),
            });
        });
    }
    for (const [key, season] of bySeason) {
        sets.unshift({
            id: `season-${key}`,
            label: season.label,
            kind: 'season',
            expiresAt: season.expiresAt,
            cardIds: season.cards.map((c) => c.id),
        });
    }
    return sets;
}

export type CardLevel = 'none' | UserCardProgress['state'];

export const LEVEL_ORDER: CardLevel[] = ['none', 'seed', 'sprout', 'gold', 'mastered'];

export interface SetProgress {
    owned: number;
    mastered: number;
    total: number;
    complete: boolean;
}

/**
 * A card is "owned" once it was really remembered: marked known (after its
 * recall check) at least once, not just seen and swiped away.
 */
export function isOwned(p: Pick<UserCardProgress, 'reviewCount'> | undefined): boolean {
    return (p?.reviewCount ?? 0) >= 1;
}

export function setProgress(set: CollectionSet, progress: Record<string, UserCardProgress | undefined>): SetProgress {
    let owned = 0;
    let mastered = 0;
    for (const id of set.cardIds) {
        const p = progress[id];
        if (!p || !isOwned(p)) continue;
        owned++;
        if (p.state === 'mastered') mastered++;
    }
    return { owned, mastered, total: set.cardIds.length, complete: owned === set.cardIds.length && owned > 0 };
}

/** Whether new cards of a season set can still be learned. */
export function seasonOpen(set: CollectionSet, now = Date.now()): boolean {
    return set.kind !== 'season' || !set.expiresAt || Date.parse(set.expiresAt) > now;
}
