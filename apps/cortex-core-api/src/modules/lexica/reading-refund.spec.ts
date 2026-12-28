import { ConfigService } from '@nestjs/config';
import { HttpException, ServiceUnavailableException } from '@nestjs/common';
import { LexicaService } from './lexica.service';
import type { StudioLlm } from '../studio/studio-llm';
import type { SupabaseService } from '../supabase/supabase.service';
import type { AiQuota } from './ai-quota';

const supabase = { serviceClient: () => null } as unknown as SupabaseService;
const who = { ip: '1.1.1.1', token: '' };
const body = {
  level: 'intermediate',
  words: [
    { id: 'a', word: 'wonder', meaning: 'tự hỏi' },
    { id: 'b', word: 'mitigate', meaning: 'giảm nhẹ' },
  ],
};

const good = {
  title: 'Một ngày',
  text: 'I wonder how we can mitigate the noise. '.repeat(18),
  translation: 'Tôi tự hỏi làm sao giảm bớt tiếng ồn. '.repeat(18),
  questions: [],
};
const answer = (json: unknown) =>
  new Response(
    JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(json) }] } }],
    }),
  );

function setup(
  main: () => Promise<unknown>,
  env: Record<string, string> = {},
  limit: string | null = null,
) {
  const quota = {
    limitHit: jest.fn(() => Promise.resolve(limit)),
    refund: jest.fn(() => Promise.resolve()),
  };
  const generateJson = jest.fn(main);
  const svc = new LexicaService(
    new ConfigService(env),
    { generateJson } as unknown as StudioLlm,
    supabase,
    quota as unknown as AiQuota,
  );
  return { svc, quota, generateJson };
}
const overloaded = () => Promise.reject(new Error('503 overloaded'));

describe('writing a reading', () => {
  afterEach(() => jest.restoreAllMocks());

  const modelOf = (call: unknown[]) =>
    /models\/([^:]+):/.exec(call[0] as string)?.[1];

  it('asks the small model first, and the main one only when it must', async () => {
    const fetched = jest
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(answer(good));
    const { svc, generateJson } = setup(overloaded, { GEMINI_API_KEY: 'k' });
    await expect(svc.reading(body, who)).resolves.toMatchObject({
      title: 'Một ngày',
    });
    expect(fetched.mock.calls.map(modelOf)).toEqual([
      'gemini-flash-lite-latest',
    ]);
    expect(generateJson).not.toHaveBeenCalled();
  });

  it('asks the main model when the small one hangs past its time', async () => {
    const timeout = new DOMException('took too long', 'TimeoutError');
    const fetched = jest
      .spyOn(global, 'fetch')
      .mockRejectedValueOnce(timeout)
      .mockResolvedValueOnce(answer(good));
    const { svc, quota } = setup(overloaded, { GEMINI_API_KEY: 'k' });
    await expect(svc.reading(body, who)).resolves.toMatchObject({
      title: 'Một ngày',
    });
    expect(fetched.mock.calls.map(modelOf)).toHaveLength(2);
    // Every call can be stopped
    for (const [, init] of fetched.mock.calls)
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(quota.refund).not.toHaveBeenCalled();
  });

  it('takes a text with most of the words on the last try only', async () => {
    const five = {
      level: 'beginner',
      words: ['wonder', 'mitigate', 'noise', 'budget', 'river'].map((w) => ({
        id: w,
        word: w,
        meaning: '',
      })),
    };
    // Holds three of the five words
    const fetched = jest
      .spyOn(global, 'fetch')
      .mockImplementation(() => Promise.resolve(answer(good)));
    const { svc } = setup(overloaded, { GEMINI_API_KEY: 'k' });
    await expect(svc.reading(five, who)).resolves.toMatchObject({
      title: 'Một ngày',
    });
    expect(fetched).toHaveBeenCalledTimes(2);
  });

  it('gives the try back and says what went wrong when every model fails', async () => {
    jest
      .spyOn(global, 'fetch')
      .mockImplementation(() =>
        Promise.resolve(new Response('', { status: 503 })),
      );
    const { svc, quota } = setup(overloaded, { GEMINI_API_KEY: 'k' });
    const e = await svc.reading(body, who).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(ServiceUnavailableException);
    const { tries } = (e as HttpException).getResponse() as { tries: string[] };
    expect(tries[0]).toMatch(/^small: no answer/);
    expect(tries[1]).toMatch(/^main: no answer/);
    expect(quota.refund).toHaveBeenCalledTimes(1);
    expect(quota.refund).toHaveBeenCalledWith('reading', who);
  });

  it('gives the try back when the text misses the words twice', async () => {
    const { svc, quota, generateJson } = setup(() =>
      Promise.resolve({ json: { ...good, text: 'Nothing here. '.repeat(60) } }),
    );
    await expect(svc.reading(body, who)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(generateJson).toHaveBeenCalledTimes(2);
    expect(quota.refund).toHaveBeenCalledTimes(1);
  });

  it('tells the app whose limit it was', async () => {
    const { svc, generateJson } = setup(overloaded, {}, 'shared');
    const e = await svc.reading(body, who).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(HttpException);
    expect((e as HttpException).getStatus()).toBe(429);
    expect((e as HttpException).getResponse()).toMatchObject({
      limit: 'shared',
    });
    expect(generateJson).not.toHaveBeenCalled();
  });
});
