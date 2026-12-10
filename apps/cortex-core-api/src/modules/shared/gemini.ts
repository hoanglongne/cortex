/**
 * The Gemini model the API uses unless GEMINI_MODEL says otherwise. Google
 * retires versions; override with GEMINI_MODEL without a deploy. Lives here,
 * not in a feature module, because Synapse, Lexica and Studio all use it.
 */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

/**
 * A smaller, cheaper model for short jobs that need no reasoning (checking one
 * sentence, reading a short recording). An alias, so it follows Google's
 * current Flash-Lite; override with LEXICA_LITE_MODEL.
 */
export const DEFAULT_GEMINI_LITE_MODEL = 'gemini-flash-lite-latest';

/**
 * As little thinking as the model allows: thinking is billed as output, and a
 * short check does not need it. Gemini 3 Flash-Lite takes "minimal"; Gemini 3
 * Flash refuses "minimal" (lowest is "low"); Gemini 2.x uses a token budget.
 */
export function leastThinking(model: string): Record<string, unknown> {
  const lite = model.includes('lite');
  if (/gemini-2\./.test(model))
    return { thinkingConfig: { thinkingBudget: lite ? 0 : 512 } };
  return { thinkingConfig: { thinkingLevel: lite ? 'minimal' : 'low' } };
}
