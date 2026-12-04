import { mondayOf, toISODate } from './week';

export const todayISO = () => toISODate(new Date());
export const thisMonday = () => mondayOf(new Date());

export const pct = (back: number, cohort: number) => (cohort > 0 ? Math.round((back / cohort) * 100) : null);

export const vnd = (n: number) => `${n.toLocaleString('vi-VN')}đ`;
