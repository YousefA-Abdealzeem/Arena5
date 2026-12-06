import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { LoaderService } from '../../../../core/services/loader.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Field, PaymentMethodId } from '../../../../core/models/models';
import { EXTRAS, PAY_METHODS, PAYMENT_NUMBER, nextDays, range } from '../../../../shared/utils';

@Component({
  selector: 'app-booking',
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css'],
})
export class BookingComponent {
  field?: Field; days = nextDays(7); date = this.days[0].value; start: number | null = null; hours = 1;
  sel: string[] = []; extras = EXTRAS;

  // ----- الدفع المسبق -----
  methods = PAY_METHODS;
  methodId: PaymentMethodId = 'vodafone';
  number = PAYMENT_NUMBER;
  senderPhone = '';
  reference = '';
  receiptName: string | null = null;
  error = ''; busy = false;

  constructor(route: ActivatedRoute, public store: StoreService, private auth: AuthService, private router: Router,
              private toast: ToastService, private loader: LoaderService, private payments: PaymentService) {
    this.field = store.fieldById(route.snapshot.paramMap.get('fieldId'));
    this.senderPhone = auth.currentUser?.phone ?? '';
  }

  get method() { return this.methods.find(m => m.id === this.methodId) ?? this.methods[0]; }

  hoursList(f: Field): number[] { return range(f.openHour, f.closeHour); }
  pickDate(d: string): void { this.date = d; this.start = null; }
  cls(f: Field, h: number): string {
    const s = this.store.slotState(f, this.date, h);
    return (this.start !== null && h >= this.start && h < this.start + this.hours) ? 'sel' : s;
  }
  stateLabel(f: Field, h: number): string {
    const s = this.store.slotState(f, this.date, h);
    return s === 'free' ? this.store.hourPrice(f, h) + ' ج' : s === 'booked' ? 'محجوز' : s === 'closed' ? 'مقفول' : 'انتهى';
  }
  pick(f: Field, h: number): void {
    if (this.store.slotState(f, this.date, h) === 'free') this.start = h;
  }
  toggle(n: string): void { this.sel = this.sel.includes(n) ? this.sel.filter(x => x !== n) : [...this.sel, n]; }
  extrasTotal(): number { return this.extras.filter(e => this.sel.includes(e.name)).reduce((s, e) => s + e.price, 0); }
  fieldTotal(f: Field): number { return this.start === null ? 0 : this.store.totalPrice(f, this.start, this.hours); }
  /** المبلغ كامل بيتدفع مسبقًا */
  total(f: Field): number { return this.fieldTotal(f) + this.extrasTotal(); }

  copy(text: string | number, what: string): void {
    const v = String(text);
    (navigator.clipboard?.writeText(v) ?? Promise.reject()).then(
      () => this.toast.show('تم نسخ ' + what + ' ✔', 'info'),
      () => this.toast.show('انسخ يدويًا: ' + v, 'info'));
  }
  onFile(e: Event): void { this.receiptName = (e.target as HTMLInputElement).files?.[0]?.name ?? null; }

  /** تحقق من بيانات الدفع قبل الإرسال */
  private validate(): string {
    if (this.start === null) return 'اختر الساعة الأول';
    if (!/^01[0125]\d{8}$/.test(this.senderPhone.trim())) return 'اكتب رقم الموبايل اللي حوّلت منه (11 رقم)';
    if (this.reference.trim().length < 4) return 'اكتب رقم العملية / المرجع بعد التحويل';
    if (this.store.db.bookings.some(b => b.payment?.reference === this.reference.trim())) return 'رقم العملية ده مستخدم قبل كده';
    return '';
  }

  confirm(f: Field): void {
    const u = this.auth.currentUser;
    if (!u || this.busy) return;
    this.error = this.validate();
    if (this.error) return;
    const start = this.start as number;
    this.busy = true; this.loader.show();
    this.payments.submit({
      method: this.methodId, amount: this.total(f), senderPhone: this.senderPhone.trim(),
      reference: this.reference.trim(), receiptName: this.receiptName,
    }).pipe(finalize(() => { this.busy = false; this.loader.hide(); })).subscribe({
      next: payment => {
        const b = this.store.createBooking({
          fieldId: f.id, userId: u.id, userName: u.name, phone: u.phone, date: this.date, startHour: start,
          hours: this.hours, total: this.total(f), extras: this.sel, source: 'online',
          status: 'pending',            // بانتظار مراجعة التحويل
          payment,
        });
        if (!b) { this.error = 'الساعات المختارة غير متاحة بالكامل، اختر مدة أقل أو وقت آخر'; return; }
        this.toast.show('تم استلام الدفع ✔ هنراجع التحويل ونأكد حجزك');
        this.router.navigate(['/home/my-bookings']);
      },
      error: () => { this.error = 'حصلت مشكلة أثناء إرسال الدفع، حاول تاني'; },
    });
  }
}