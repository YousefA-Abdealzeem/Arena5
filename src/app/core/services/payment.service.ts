import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Payment, PaymentMethodId } from '../models/models';
import { PAYMENT_NUMBER } from '../../shared/utils';

export interface PaymentInput {
  method: PaymentMethodId;
  amount: number;
  senderPhone: string;
  reference: string;
  receiptName: string | null;
}

/**
 * خدمة الدفع المسبق.
 * حاليًا: محاكاة (فرونت فقط) — الدفع بيتم برّه المنصة على الرقم المستلم،
 * واللاعب بيسجّل بيانات التحويل، وصاحب الملعب بيراجعها ويأكد.
 *
 * لما الباك إند يجهز: غيّر submit() بس لـ
 *   return this.http.post<Payment>('/api/payments', input);
 * وباقي التطبيق مش هيتغيّر.
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  readonly receiverNumber = PAYMENT_NUMBER;

  submit(input: PaymentInput): Observable<Payment> {
    const payment: Payment = { ...input, status: 'under_review', paidAt: new Date().toISOString() };
    return of(payment).pipe(delay(1100));
  }
}