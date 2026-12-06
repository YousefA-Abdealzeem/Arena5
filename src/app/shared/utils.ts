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

/** رقم استلام المدفوعات (فودافون كاش / إنستاباي / فوري) — غيّره من هنا فقط */
export const PAYMENT_NUMBER = '01050202407';

export interface PayMethod {
  id: 'vodafone' | 'instapay' | 'fawry';
  label: string; icon: string; howTo: string; refLabel: string;
}
export const PAY_METHODS: PayMethod[] = [
  { id: 'vodafone', label: 'فودافون كاش', icon: 'smartphone',
    howTo: 'افتح تطبيق «أنا فودافون» أو كود فودافون كاش وحوّل المبلغ بالظبط للرقم ده.', refLabel: 'رقم العملية (من رسالة فودافون كاش)' },
  { id: 'instapay', label: 'إنستاباي', icon: 'account_balance',
    howTo: 'افتح تطبيق إنستاباي واختار «إرسال» ثم «رقم الموبايل» وحوّل المبلغ بالظبط للرقم ده.', refLabel: 'رقم المرجع (Reference) من إنستاباي' },
  { id: 'fawry', label: 'فوري', icon: 'receipt_long',
    howTo: 'ادفع من تطبيق فوري أو أقرب منفذ فوري وحوّل المبلغ بالظبط للرقم ده.', refLabel: 'رقم العملية من إيصال فوري' },
];
export const payLabel = (id: string): string => PAY_METHODS.find(m => m.id === id)?.label ?? id;
