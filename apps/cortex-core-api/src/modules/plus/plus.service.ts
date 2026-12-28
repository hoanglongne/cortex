import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { FOUNDER_PLACES, PLANS, isPlanId, type Plan } from './plans';
import { PAYOS_API, signPaymentRequest, verifiedWebhook } from './payos';

type Res<T = unknown> = { data: T; error: { message: string } | null };

/** How long a learner's Plus status is remembered by the AI limits. */
const STATUS_MS = 60_000;
/** A payment link lasts this long. */
const LINK_MINUTES = 15;
/** New orders per learner per hour (a loop of checkouts makes nothing but rows). */
const CHECKOUTS_PER_HOUR = 10;

export interface PlusOffer {
  open: boolean;
  plans: (Plan & { left?: number })[];
}

@Injectable()
export class PlusService {
  private readonly log = new Logger(PlusService.name);
  private readonly status = new Map<
    string,
    { kind: 'paid' | 'class' | null; at: number }
  >();
  private readonly checkouts = new Map<string, number[]>();

  constructor(
    private readonly config: ConfigService,
    private readonly supabase: SupabaseService,
  ) {}

  private keys() {
    const clientId = this.config.get<string>('PAYOS_CLIENT_ID');
    const apiKey = this.config.get<string>('PAYOS_API_KEY');
    const checksum = this.config.get<string>('PAYOS_CHECKSUM_KEY');
    return clientId && apiKey && checksum
      ? { clientId, apiKey, checksum }
      : null;
  }

  private db() {
    const db = this.supabase.serviceClient();
    if (!db) throw new ServiceUnavailableException('Plus is not open yet');
    return db;
  }

  /** Where PayOS sends the learner back to. Fixed on the server: no open redirect. */
  private appUrl(): string {
    return (
      this.config.get<string>('LEXICA_PUBLIC_URL') ??
      'https://lexica.cortexlearn.app'
    ).replace(/\/+$/, '');
  }

  /** Which Plus a learner has now: 'paid', 'class' or none. Remembered for a minute; none when unknown. */
  async kind(userId: string): Promise<'paid' | 'class' | null> {
    const hit = this.status.get(userId);
    if (hit && Date.now() - hit.at < STATUS_MS) return hit.kind;
    const db = this.supabase.serviceClient();
    if (!db) return null;
    try {
      const res = (await db.rpc('lexica_plus_kind', {
        p_user: userId,
      })) as Res<string | null>;
      if (res.error) throw new Error(res.error.message);
      const kind =
        res.data === 'paid' || res.data === 'class' ? res.data : null;
      if (this.status.size > 5000) this.status.clear();
      this.status.set(userId, { kind, at: Date.now() });
      return kind;
    } catch (e) {
      this.log.warn(`plus status failed: ${String(e)}`);
      return null;
    }
  }

  /** Whether a learner has Plus now (bought it, or through a class). */
  async isPlus(userId: string): Promise<boolean> {
    return (await this.kind(userId)) !== null;
  }

  /** Whether a learner paid for Plus. Class Plus does not count: it has no new Gemini voices. */
  async isPaid(userId: string): Promise<boolean> {
    return (await this.kind(userId)) === 'paid';
  }

  /** The plans on sale, and how many founder places are left. */
  async offer(): Promise<PlusOffer> {
    const open = Boolean(this.keys() && this.supabase.serviceClient());
    const plans: PlusOffer['plans'] = [PLANS.m1, PLANS.m3, PLANS.y1];
    if (open) {
      const left = FOUNDER_PLACES - (await this.foundersSold());
      if (left > 0) plans.push({ ...PLANS.founder, left });
    }
    if (this.config.get<string>('PLUS_TEST_PLAN') === '1')
      plans.push(PLANS.test);
    return { open, plans };
  }

  private async foundersSold(): Promise<number> {
    const res = (await this.db().rpc('lexica_founders_sold')) as Res<number>;
    if (res.error) throw new Error(res.error.message);
    return res.data ?? 0;
  }

  /** My Plus, for the app. */
  async me(accessToken: string) {
    const db = this.supabase.clientForToken(accessToken);
    if (!db) throw new ServiceUnavailableException('Supabase is not set up');
    const res = (await db.rpc('lexica_plus_status')) as Res<{
      plus: boolean;
      until: string | null;
      founder: boolean;
      via_class: boolean;
    }>;
    if (res.error) throw new Error(res.error.message);
    return res.data;
  }

  /** A PayOS payment link for one plan. Accounts only: guests would lose Plus with their device. */
  async checkout(userId: string, accessToken: string, body: unknown) {
    const planId = (body as { plan?: unknown } | null)?.plan;
    if (!isPlanId(planId)) throw new BadRequestException('Unknown plan');
    const keys = this.keys();
    if (!keys) throw new ServiceUnavailableException('Plus is not open yet');
    if (planId === 'test' && this.config.get<string>('PLUS_TEST_PLAN') !== '1')
      throw new BadRequestException('Unknown plan');
    if (planId === 'founder' && (await this.foundersSold()) >= FOUNDER_PLACES)
      throw new HttpException('No founder places left', HttpStatus.GONE);

    const { data: who } = await this.db().auth.getUser(accessToken);
    if (!who.user || who.user.is_anonymous)
      throw new ForbiddenException('Sign in with an email to buy Plus');

    const now = Date.now();
    const recent = (this.checkouts.get(userId) ?? []).filter(
      (t) => now - t < 3_600_000,
    );
    if (recent.length >= CHECKOUTS_PER_HOUR)
      throw new HttpException(
        'Too many orders, try again later',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    this.checkouts.set(userId, [...recent, now]);

    const plan = PLANS[planId];
    const made = (await this.db()
      .from('lexica_orders')
      .insert({
        user_id: userId,
        plan: plan.id,
        amount: plan.amount,
        days: plan.days,
      })
      .select('order_code')
      .single()) as Res<{ order_code: number } | null>;
    if (made.error || !made.data)
      throw new Error(made.error?.message ?? 'order not made');
    const orderCode = Number(made.data.order_code);

    const app = this.appUrl();
    const request = {
      orderCode,
      amount: plan.amount,
      // Shows in the bank transfer; PayOS allows 9 characters without a linked account
      description: `LX${orderCode}`.slice(0, 9),
      returnUrl: `${app}/plus?paid=${orderCode}`,
      cancelUrl: `${app}/plus?cancelled=${orderCode}`,
    };
    const res = await fetch(`${PAYOS_API}/v2/payment-requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': keys.clientId,
        'x-api-key': keys.apiKey,
      },
      body: JSON.stringify({
        ...request,
        items: [
          { name: `Lexica Plus ${plan.name}`, quantity: 1, price: plan.amount },
        ],
        expiredAt: Math.floor(now / 1000) + LINK_MINUTES * 60,
        signature: signPaymentRequest(request, keys.checksum),
      }),
    });
    const reply = (await res.json().catch(() => null)) as {
      code?: string;
      desc?: string;
      data?: { checkoutUrl?: string; paymentLinkId?: string };
    } | null;
    const checkoutUrl = reply?.data?.checkoutUrl;
    if (!res.ok || reply?.code !== '00' || !checkoutUrl) {
      this.log.warn(`payos ${res.status} ${reply?.code} ${reply?.desc}`);
      await this.db()
        .from('lexica_orders')
        .update({ status: 'cancelled' })
        .eq('order_code', orderCode);
      throw new ServiceUnavailableException(
        'The payment service is not answering',
      );
    }
    await this.db()
      .from('lexica_orders')
      .update({ payment_link_id: reply.data?.paymentLinkId ?? null })
      .eq('order_code', orderCode);
    return { orderCode, checkoutUrl };
  }

  /**
   * PayOS says a payment happened. Signed with the checksum key; anything else is
   * refused. Unknown orders (PayOS's own test when the webhook is set up) are
   * answered OK and ignored.
   */
  async webhook(body: unknown) {
    const keys = this.keys();
    if (!keys) throw new ServiceUnavailableException('Plus is not open yet');
    const data = verifiedWebhook(body, keys.checksum);
    if (!data) throw new BadRequestException('Bad signature');
    if (data.code !== '00') return { ok: true };
    const res = (await this.db().rpc('lexica_order_paid', {
      p_order: data.orderCode,
      p_amount: data.amount,
      p_reference: typeof data.reference === 'string' ? data.reference : null,
    })) as Res<{ ok: boolean; reason?: string; user?: string | null }>;
    if (res.error) throw new Error(res.error.message);
    if (!res.data.ok)
      this.log.warn(`payos order ${data.orderCode}: ${res.data.reason}`);
    if (res.data.user) this.status.delete(res.data.user);
    return { ok: true };
  }
}
