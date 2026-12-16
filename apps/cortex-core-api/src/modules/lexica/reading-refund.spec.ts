import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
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

describe('writing a reading when the AI fails', () => {
  it('gives the try back and says the service is unavailable', async () => {
    const quota = {
      take: jest.fn(() => Promise.resolve(true)),
      refund: jest.fn(() => Promise.resolve()),
    };
    const llm = {
      generateJson: jest.fn(() => Promise.reject(new Error('503 overloaded'))),
    } as unknown as StudioLlm;
    const svc = new LexicaService(
      new ConfigService({}),
      llm,
      supabase,
      quota as unknown as AiQuota,
    );
    await expect(svc.reading(body, who)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(quota.refund).toHaveBeenCalledWith('reading', who);
  });
});
