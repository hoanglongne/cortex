import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * PayOS (VietQR payment links), the two signatures its SDK makes
 * (@payos/node 2.x, crypto/node-crypto.js): HMAC-SHA256 with the checksum key,
 * hex. Written here instead of adding the SDK: two functions and one request.
 */
export const PAYOS_API = 'https://api-merchant.payos.vn';

export interface PaymentRequest {
  orderCode: number;
  amount: number;
  description: string;
  returnUrl: string;
  cancelUrl: string;
}

/** The signature of a new payment link: five fields in this order. */
export function signPaymentRequest(r: PaymentRequest, key: string): string {
  const s = `amount=${r.amount}&cancelUrl=${r.cancelUrl}&description=${r.description}&orderCode=${r.orderCode}&returnUrl=${r.returnUrl}`;
  return createHmac('sha256', key).update(s).digest('hex');
}

/** The signature of webhook data: every field, keys sorted, null as empty. */
export function signData(data: Record<string, unknown>, key: string): string {
  const s = Object.keys(data)
    .sort()
    .filter((k) => data[k] !== undefined)
    .map((k) => {
      let v = data[k];
      if (Array.isArray(v)) v = JSON.stringify(v);
      if (v === null || v === 'null' || v === 'undefined') v = '';
      return `${k}=${String(v)}`;
    })
    .join('&');
  return createHmac('sha256', key).update(s).digest('hex');
}

export interface WebhookData {
  orderCode: number;
  amount: number;
  code: string;
  reference?: string;
  [k: string]: unknown;
}

/** The webhook's data when its signature is right, else null. */
export function verifiedWebhook(
  body: unknown,
  key: string,
): WebhookData | null {
  const b = (body ?? {}) as { data?: unknown; signature?: unknown };
  const data = b.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (typeof b.signature !== 'string' || !b.signature) return null;
  const record = data as Record<string, unknown>;
  // Values that could shift the signed string's fields (the SDK refuses them too)
  for (const [k, v] of Object.entries(record)) {
    if (!/^[A-Za-z0-9_]+$/.test(k)) return null;
    if (v !== null && typeof v === 'object') return null;
    if (typeof v === 'string' && /&[A-Za-z0-9_]+=/.test(v)) return null;
  }
  const want = Buffer.from(signData(record, key));
  const got = Buffer.from(b.signature);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  if (typeof record.orderCode !== 'number' || typeof record.amount !== 'number')
    return null;
  return record as WebhookData;
}
