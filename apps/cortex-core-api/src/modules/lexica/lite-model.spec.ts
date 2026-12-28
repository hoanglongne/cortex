import { ConfigService } from '@nestjs/config';
import { LexicaService } from './lexica.service';
import type { StudioLlm } from '../studio/studio-llm';
import type { SupabaseService } from '../supabase/supabase.service';
import type { AiQuota } from './ai-quota';

const quota = { limitHit: () => Promise.resolve(null) } as unknown as AiQuota;
const supabase = { serviceClient: () => null } as unknown as SupabaseService;
const llm = {
  generateJson: jest.fn(() =>
    Promise.resolve({ json: { uses: true, ok: true, note: 'groq' } }),
  ),
} as unknown as StudioLlm;

const who = { ip: '1.1.1.1', token: '' };
const sentence = {
  word: 'postpone',
  meaning: 'hoãn',
  sentence: 'We postpone the trip.',
};

function service(env: Record<string, string>) {
  return new LexicaService(new ConfigService(env), llm, supabase, quota);
}

function reply(json: unknown) {
  return {
    ok: true,
    status: 200,
    json: () =>
      Promise.resolve({
        candidates: [{ content: { parts: [{ text: JSON.stringify(json) }] } }],
      }),
  };
}

type Call = [string, { body: string }];
const thinking = (init: { body: string }) =>
  (JSON.parse(init.body) as { generationConfig: { thinkingConfig: unknown } })
    .generationConfig.thinkingConfig;

describe('Lexica on the small model', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('checks a sentence on Flash-Lite with thinking off', async () => {
    fetchMock.mockResolvedValue(reply({ uses: true, ok: true, note: 'Tốt' }));
    const out = await service({ GEMINI_API_KEY: 'k' }).sentence(sentence, who);
    expect(out).toMatchObject({ uses: true, ok: true, note: 'Tốt' });
    const [url, init] = fetchMock.mock.calls[0] as Call;
    expect(url).toContain('/gemini-flash-lite-latest:generateContent');
    expect(thinking(init)).toEqual({
      thinkingLevel: 'minimal',
    });
  });

  it('asks the main model once when the small one fails', async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 404, json: () => ({}) })
      .mockResolvedValueOnce(
        reply({ transcript: 'we postpone the trip', confidence: 0.9 }),
      );
    const out = await service({ GEMINI_API_KEY: 'k' }).transcribe(
      { audio: 'UklGRg==', target: 'We postpone the trip.' },
      who,
    );
    expect(out.transcripts).toEqual(['we postpone the trip']);
    const [second, init] = fetchMock.mock.calls[1] as Call;
    expect(second).toContain('/gemini-3.8-flash:generateContent');
    // Gemini 3 Flash refuses "minimal"
    expect(thinking(init)).toEqual({
      thinkingLevel: 'low',
    });
  });

  it('keeps Groq when Studio was set to it on purpose', async () => {
    const out = await service({
      GEMINI_API_KEY: 'k',
      STUDIO_LLM_PROVIDER: 'groq',
    }).sentence(sentence, who);
    expect(out.note).toBe('groq');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
