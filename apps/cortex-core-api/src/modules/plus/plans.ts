/**
 * Lexica Plus: prepaid periods, nothing renews by itself (docs/LEXICA_PLUS_PLAN.md).
 * Prices live in code, not env, so nobody changes a price without a deploy.
 */
export type PlanId = 'm1' | 'm3' | 'y1' | 'founder' | 'test';

export interface Plan {
  id: PlanId;
  /** VND */
  amount: number;
  days: number;
  name: string;
}

export const PLANS: Record<PlanId, Plan> = {
  m1: { id: 'm1', amount: 79_000, days: 31, name: '1 tháng' },
  m3: { id: 'm3', amount: 199_000, days: 92, name: '3 tháng' },
  y1: { id: 'y1', amount: 649_000, days: 365, name: '12 tháng' },
  // Founding members: the first 100, the price kept when they renew
  founder: {
    id: 'founder',
    amount: 499_000,
    days: 365,
    name: 'Thành viên sáng lập, 12 tháng',
  },
  // A real payment of a tiny amount, to try the whole path; only with PLUS_TEST_PLAN=1
  test: { id: 'test', amount: 2_000, days: 1, name: 'Thử thanh toán, 1 ngày' },
};

export const FOUNDER_PLACES = 100;

export const isPlanId = (v: unknown): v is PlanId =>
  typeof v === 'string' && Object.keys(PLANS).includes(v);
