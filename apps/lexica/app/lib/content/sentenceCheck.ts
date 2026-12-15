/**
 * Kind feedback on a sentence the learner wrote with one of their words
 * (POST /v1/lexica/sentence). Null when the API is not there: the caller
 * then only checks that the word is in the sentence.
 */
import { CORTEX_API_URL } from '../cortexConfig';
import { capture } from '../productAnalytics';
import { authHeaders, getCortexAuth } from '../cortexAuth';

export interface SentenceFeedback {
    uses: boolean;
    ok: boolean;
    note: string;
    better?: string;
}

/** The API said today's free checks are used up (HTTP 429). The sentence can still be saved. */
export interface SentenceLimit {
    limited: true;
}

export const isSentenceLimit = (r: SentenceFeedback | SentenceLimit | null): r is SentenceLimit => r !== null && 'limited' in r;

export async function checkSentence(word: string, meaning: string, sentence: string): Promise<SentenceFeedback | SentenceLimit | null> {
    if (!CORTEX_API_URL) return null;
    try {
        // Signed in (guests too): the free checks are counted per account, not per IP
        const auth = await getCortexAuth().catch(() => null);
        const res = await fetch(`${CORTEX_API_URL}/v1/lexica/sentence`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(auth ? authHeaders(auth) : {}) },
            body: JSON.stringify({ word: word.toLowerCase(), meaning: meaning.slice(0, 60), sentence }),
        });
        if (res.status === 429) {
            capture('limit_reached', { kind: 'sentence' });
            return { limited: true };
        }
        if (!res.ok) return null;
        return (await res.json()) as SentenceFeedback;
    } catch {
        return null;
    }
}
