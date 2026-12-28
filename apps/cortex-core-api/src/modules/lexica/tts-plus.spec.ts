import { ConfigService } from '@nestjs/config';
import { ForbiddenException } from '@nestjs/common';
import { LexicaService } from './lexica.service';
import type { StudioLlm } from '../studio/studio-llm';
import type { SupabaseService } from '../supabase/supabase.service';
import type { AiQuota } from './ai-quota';

const supabase = { serviceClient: () => null } as unknown as SupabaseService;
const llm = {} as unknown as StudioLlm;
const who = { ip: '1.1.1.1', token: 'jwt' };

function make(env: Record<string, string>, plus: boolean) {
  const quota = {
    limitHit: jest.fn(() => Promise.resolve(null)),
    isPaidAsker: jest.fn(() => Promise.resolve(plus)),
  };
  const svc = new LexicaService(
    new ConfigService(env),
    llm,
    supabase,
    quota as unknown as AiQuota,
  );
  return { svc, quota };
}

describe('new voices are part of Plus', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('refuses a free account before spending anything', async () => {
    const { svc, quota } = make({ GEMINI_API_KEY: 'k' }, false);
    await expect(svc.tts({ text: 'hello there' }, who)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(quota.limitHit).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('lets a free account through when LEXICA_TTS_FREE=on', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const { svc, quota } = make(
      { GEMINI_API_KEY: 'k', LEXICA_TTS_FREE: 'on' },
      false,
    );
    await svc.tts({ text: 'hello there' }, who).catch(() => undefined);
    expect(quota.limitHit).toHaveBeenCalledWith('tts', who);
  });

  it('lets a Plus account make a voice (and counts it)', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const { svc, quota } = make({ GEMINI_API_KEY: 'k' }, true);
    await svc.tts({ text: 'hello there' }, who).catch(() => undefined);
    expect(quota.limitHit).toHaveBeenCalledWith('tts', who);
  });
});
