export type CardState = 'seed' | 'sprout' | 'gold' | 'mastered';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type UserArchetype = 'casual' | 'tech' | 'business' | 'student';

export interface VocabCardData {
    id: string;
    word: string;
    ipa?: string;
    elo: number;
    level: DifficultyLevel;
    // OLD FORMAT (deprecated): Single scenario string
    scenario?: string;
    // NEW FORMAT: Multiple scenarios by user archetype
    scenarios?: Partial<Record<UserArchetype, string>>;
    translationHint: string;
    /** Two natural English phrases with the word, e.g. "abundant supply". */
    collocations?: string[];
    /** Which branch deals this card (docs/LEXICA_DIRECTION.md): 'cert' (default) or 'talk'. */
    branch?: 'cert' | 'talk';
    /** Giao tiếp cards: a situation to say the phrase in, and a model sentence. */
    situation?: { prompt: string; model: string };
    /** Giao tiếp cards: why the phrase is worth learning (data/talkNotes.ts), shown under the meaning. */
    note?: string;
    /** Put into this deck by the learner themselves ("Thêm vào phiên học"). */
    queued?: boolean;
    state: CardState;
    isBossCard?: boolean;

    /** Set on cards published from Lexica Studio (Trend Drops). */
    trend?: { label: string; expiresAt?: string; dropId?: string };
    /** Pre-generated audio clips (see docs/LEXICA_AUDIO_SPEC.md). */
    audio?: { word?: string; meaning?: string; scenario?: string };
    /** Bumped when a published card is edited. */
    revision?: number;

    upgradeModule?: {
        simpleSentence: string;
        targetSlot: string;
        academicOptions: {
            text: string;
            nuance: string;
            formalityScore: number;
        }[];
    };

    surgeryModule?: {
        prefix?: { text: string; meaning: string; relatedWords?: { word: string; meaning: string }[] };
        prefix2?: { text: string; meaning: string; relatedWords?: { word: string; meaning: string }[] };
        root: { text: string; meaning: string; relatedWords?: { word: string; meaning: string }[] };
        root2?: { text: string; meaning: string; relatedWords?: { word: string; meaning: string }[] };
        suffix?: { text: string; meaning: string; relatedWords?: { word: string; meaning: string }[] };
    };
}
