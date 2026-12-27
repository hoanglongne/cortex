import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { StudioLlm, parseJson } from '../studio/studio-llm';
import {
  DEFAULT_GEMINI_LITE_MODEL,
  DEFAULT_GEMINI_MODEL,
  leastThinking,
} from '../shared/gemini';
import { AiQuota, type AiKind, type Asker } from './ai-quota';
import {
  MAX_AUDIO_BASE64,
  parseSentenceReply,
  parseTranscript,
  pcmRate,
  pcmToWav,
  readingFromReply,
  readingInput,
  readingKey,
  readingPrompt,
  sentenceInput,
  sentencePrompt,
  str,
  transcribePrompt,
  ttsInput,
  ttsKey,
  ttsPrompt,
} from './lexica-ai';

const BUCKET = 'lexica-content';
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Small in-memory LRU in front of the storage cache. */
class Lru<V> {
  private map = new Map<string, V>();
  constructor(private readonly max: number) {}
  get(k: string): V | undefined {
    const v = this.map.get(k);
    if (v !== undefined) {
      this.map.delete(k);
      this.map.set(k, v);
    }
    return v;
  }
  set(k: string, v: V) {
    this.map.delete(k);
    this.map.set(k, v);
    if (this.map.size > this.max)
      this.map.delete(this.map.keys().next().value as string);
  }
}

/**
 * At most `max` jobs at once; the rest wait their turn (up to `maxWaiting`,
 * then they are refused at once so a crowd cannot pile up minutes of waiting).
 * The voice model answers a few requests a minute; many at once only make
 * all of them fail, a short queue lets most of them succeed.
 */
export class Gate {
  private active = 0;
  private waiting: (() => void)[] = [];
  constructor(
    private readonly max: number,
    private readonly maxWaiting: number,
  ) {}
  async run<T>(job: () => Promise<T>): Promise<T> {
    if (this.active >= this.max) {
      if (this.waiting.length >= this.maxWaiting)
        throw new HttpException(
          'The voice is busy, try again in a moment',
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    }
    this.active++;
    try {
      return await job();
    } finally {
      this.active--;
      this.waiting.shift()?.();
    }
  }
}

@Injectable()
export class LexicaService {
  private readonly log = new Logger(LexicaService.name);
  private readings = new Lru<unknown>(300);
  private clips = new Lru<Buffer>(400);
  /** Clips being made right now: a second request for the same clip waits for the first instead of calling the voice model again */
  private making = new Map<string, Promise<Buffer>>();
  private voiceGate = new Gate(2, 12);

  constructor(
    private readonly config: ConfigService,
    private readonly llm: StudioLlm,
    private readonly supabase: SupabaseService,
    private readonly quota: AiQuota,
  ) {}

  /** A reading around the learner's words; the same word set is written once for everyone. */
  async reading(body: unknown, who: Asker) {
    const input = readingInput(body);
    if (!input) throw new BadRequestException('Need 2–6 English words');
    const key = `reading/${readingKey(input)}.json`;
    const hit = this.readings.get(key) ?? (await this.loadJson(key));
    if (hit) {
      this.readings.set(key, hit);
      return hit;
    }
    await this.take('reading', who);
    // Two tries. The main model is often overloaded for a moment and says so at
    // once; the small model is a separate pool, so it writes the second one.
    let useLite = false;
    for (let attempt = 0; attempt < 2; attempt++) {
      let json: unknown;
      try {
        json = useLite
          ? await this.liteJson([{ text: readingPrompt(input) }], 0.9)
          : (await this.llm.generateJson(readingPrompt(input))).json;
      } catch (e) {
        this.log.warn(
          `reading try ${attempt + 1} failed (${useLite ? 'small' : 'main'} model): ${String(e)}`,
        );
        useLite = Boolean(this.config.get<string>('GEMINI_API_KEY'));
        continue;
      }
      const draft = readingFromReply(input, json);
      if (!draft) {
        this.log.warn(`reading try ${attempt + 1} unusable`);
        continue;
      }
      const out = { id: `r_${readingKey(input)}`, ...draft };
      this.readings.set(key, out);
      void this.save(key, Buffer.from(JSON.stringify(out)), 'application/json');
      return out;
    }
    // The learner got nothing, so the try is not used up
    await this.quota.refund('reading', who);
    throw new ServiceUnavailableException('Could not write a reading');
  }

  /** Kind feedback on a sentence the learner wrote with a word. Not cached: every sentence differs. */
  async sentence(body: unknown, who: Asker) {
    const input = sentenceInput(body);
    if (!input) throw new BadRequestException('Need a word and a sentence');
    await this.take('sentence', who);
    // The small model is enough to check one sentence. Studio's provider only
    // when it was set to Groq on purpose, or there is no Gemini key.
    const useGemini =
      Boolean(this.config.get<string>('GEMINI_API_KEY')) &&
      this.config.get<string>('STUDIO_LLM_PROVIDER') !== 'groq';
    const json = useGemini
      ? await this.liteJson([{ text: sentencePrompt(input) }], 0.4)
      : (await this.llm.generateJson(sentencePrompt(input))).json;
    const reply = parseSentenceReply(json);
    if (!reply) throw new ServiceUnavailableException('Could not check it');
    return reply;
  }

  /** What the learner said, when the browser could not recognise it. Not cached: every attempt differs. */
  async transcribe(body: unknown, who: Asker) {
    const o = (body ?? {}) as Record<string, unknown>;
    const audio = typeof o.audio === 'string' ? o.audio : '';
    const target = str(o.target).slice(0, 200);
    if (!audio || audio.length > MAX_AUDIO_BASE64 || !target)
      throw new BadRequestException('Need a short WAV recording and a target');
    await this.take('transcribe', who);
    const json = await this.liteJson(
      [
        { inlineData: { mimeType: 'audio/wav', data: audio } },
        { text: transcribePrompt(target) },
      ],
      0,
      this.config.get<string>('LEXICA_SPEECH_MODEL'),
    );
    const { transcript, confidence } = parseTranscript(json);
    return { transcripts: transcript ? [transcript] : [], confidence };
  }

  /** A natural voice for a word or a sentence, as WAV. Cached for good. */
  async tts(query: Record<string, unknown>, who: Asker): Promise<Buffer> {
    const input = ttsInput(query);
    if (!input) throw new BadRequestException('Need text (≤ 1200 chars)');
    const key = `tts/${ttsKey(input)}.wav`;
    const hit = this.clips.get(key) ?? (await this.load(key));
    if (hit) {
      this.clips.set(key, hit);
      return hit;
    }
    const running = this.making.get(key);
    if (running) return running;
    // A new voice costs money: free accounts hear the pre-made clips and the device's voice. LEXICA_TTS_FREE=on lets them make new ones.
    if (
      this.config.get<string>('LEXICA_TTS_FREE') !== 'on' &&
      !(await this.quota.isPaidAsker(who))
    )
      throw new ForbiddenException('New voices are part of Lexica Plus');
    await this.take('tts', who);
    // Someone may have started the same clip while the count was taken
    const started = this.making.get(key);
    if (started) return started;
    const job = this.voiceGate.run(() => this.makeClip(key, input));
    this.making.set(key, job);
    try {
      return await job;
    } finally {
      this.making.delete(key);
    }
  }

  private async makeClip(
    key: string,
    input: NonNullable<ReturnType<typeof ttsInput>>,
  ): Promise<Buffer> {
    const model =
      this.config.get<string>('LEXICA_TTS_MODEL') ??
      'gemini-2.5-flash-preview-tts';
    const reply = await this.gemini(model, {
      contents: [
        { role: 'user', parts: [{ text: ttsPrompt(input.text, input.slow) }] },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: input.voice } },
        },
      },
    });
    const part = reply?.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data,
    );
    if (!part?.inlineData)
      throw new ServiceUnavailableException('No audio from the voice model');
    const wav = pcmToWav(
      Buffer.from(part.inlineData.data, 'base64'),
      pcmRate(part.inlineData.mimeType),
    );
    this.clips.set(key, wav);
    void this.save(key, wav, 'audio/wav');
    return wav;
  }

  /**
   * A short JSON job on the small model with thinking off (cheapest per call).
   * If that model fails (a retired alias, an outage), once more on the main one.
   * Null when the reply is not JSON.
   */
  private async liteJson(
    parts: GeminiPart[],
    temperature: number,
    model?: string,
  ): Promise<unknown> {
    const lite =
      model ??
      this.config.get<string>('LEXICA_LITE_MODEL') ??
      DEFAULT_GEMINI_LITE_MODEL;
    const main =
      this.config.get<string>('GEMINI_MODEL') ?? DEFAULT_GEMINI_MODEL;
    const ask = (m: string) =>
      this.gemini(m, {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature,
          ...leastThinking(m),
        },
      });
    let reply: GeminiReply | null;
    try {
      reply = await ask(lite);
    } catch (e) {
      if (lite === main || !this.config.get<string>('GEMINI_API_KEY')) throw e;
      this.log.warn(`${lite} failed, asking ${main}`);
      reply = await ask(main);
    }
    const text = reply?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('');
    try {
      return parseJson(text ?? '');
    } catch {
      return null;
    }
  }

  private async take(kind: AiKind, who: Asker) {
    const limit = await this.quota.limitHit(kind, who);
    if (limit)
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Free AI for today is used up, try again tomorrow',
          limit,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
  }

  private async gemini(
    model: string,
    body: unknown,
  ): Promise<GeminiReply | null> {
    const key = this.config.get<string>('GEMINI_API_KEY');
    if (!key) throw new ServiceUnavailableException('GEMINI_API_KEY not set');
    const call = () =>
      fetch(`${GEMINI}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
      });
    let res = await call();
    // Rate limit: one more try after a short wait, then give up (the app falls back to another voice)
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 2500));
      res = await call();
    }
    if (!res.ok) {
      this.log.warn(`gemini ${model} ${res.status}`);
      throw new ServiceUnavailableException('Model unavailable');
    }
    return (await res.json()) as GeminiReply;
  }

  // Storage cache (service role). Without it, the in-memory cache still works.
  private async load(path: string): Promise<Buffer | null> {
    const client = this.supabase.serviceClient();
    if (!client) return null;
    try {
      const { data } = await client.storage
        .from(BUCKET)
        .download(`cache/${path}`);
      return data ? Buffer.from(await data.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }

  private async loadJson(path: string): Promise<unknown> {
    const buf = await this.load(path);
    if (!buf) return null;
    try {
      return JSON.parse(buf.toString('utf8')) as unknown;
    } catch {
      return null;
    }
  }

  private async save(path: string, data: Buffer, contentType: string) {
    const client = this.supabase.serviceClient();
    if (!client) return;
    try {
      await client.storage
        .from(BUCKET)
        .upload(`cache/${path}`, data, { contentType, upsert: true });
    } catch (e) {
      this.log.warn(`cache save failed: ${String(e)}`);
    }
  }
}

interface GeminiPart {
  text?: string;
  inlineData?: { mimeType?: string; data: string };
}

interface GeminiReply {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
}
