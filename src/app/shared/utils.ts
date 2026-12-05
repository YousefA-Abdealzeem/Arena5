import { ymd } from '../core/data/seed';

export interface DayItem { value: string; weekday: string; day: string; }

export function nextDays(n: number, start = 0): DayItem[] {
  const out: DayItem[] = [];
  for (let i = start; i < start + n; i++) {
    const v = ymd(i);
    const d = new Date(v + 'T00:00:00');
    out.push({
      value: v,
      weekday: i === 0 ? 'اليوم' : i === 1 ? 'غدًا' : d.toLocaleDateString('ar-EG', { weekday: 'long' }),
      day: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }),
    });
  }
  return out;
}

export function range(from: number, to: number): number[] {
  const r: number[] = [];
  for (let i = from; i < to; i++) r.push(i);
  return r;
}

export const EXTRAS = [
  { name: 'كورة', price: 20 },
  { name: 'فانلات', price: 50 },
  { name: 'مياه', price: 15 },
  { name: 'حكم', price: 100 },
];

export const PAYMENT_METHODS = ['فودافون كاش', 'إنستاباي', 'فوري', 'الدفع في الملعب (مع عربون)'];
