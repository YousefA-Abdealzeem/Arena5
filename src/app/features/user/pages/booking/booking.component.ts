import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { LoaderService } from '../../../../core/services/loader.service';
import { Field } from '../../../../core/models/models';
import { EXTRAS, PAYMENT_METHODS, nextDays, range } from '../../../../shared/utils';

@Component({
  selector: 'app-booking',
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.css'],
})
export class BookingComponent {
  field?: Field; days = nextDays(7); date = this.days[0].value; start: number | null = null; hours = 1;
  sel: string[] = []; extras = EXTRAS; methods = PAYMENT_METHODS; method = PAYMENT_METHODS[0]; error = ''; busy = false;
  constructor(route: ActivatedRoute, public store: StoreService, private auth: AuthService, private router: Router, private toast: ToastService, private loader: LoaderService) {
    this.field = store.fieldById(route.snapshot.paramMap.get('fieldId'));
  }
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
  total(f: Field): number { return this.fieldTotal(f) + this.extrasTotal(); }
  deposit(f: Field): number { return Math.round(this.total(f) * f.depositPercent / 100); }

  confirm(f: Field): void {
    const u = this.auth.currentUser;
    if (!u || this.start === null || this.busy) return;
    this.error = ''; this.busy = true;
    const start = this.start;
    // لودر الكورة بيتملي 0→100 أثناء معالجة الحجز والدفع
    this.loader.run(() => {
      this.busy = false;
      const b = this.store.createBooking({
        fieldId: f.id, userId: u.id, userName: u.name, phone: u.phone, date: this.date, startHour: start,
        hours: this.hours, total: this.total(f), deposit: this.deposit(f), extras: this.sel, source: 'online', status: 'confirmed',
      });
      if (!b) { this.error = 'الساعات المختارة غير متاحة بالكامل، اختر مدة أقل أو وقت آخر'; return; }
      this.toast.show('تم تأكيد الحجز ✔');
      this.router.navigate(['/home/my-bookings']);
    });
  }
}