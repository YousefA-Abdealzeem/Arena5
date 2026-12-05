import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { nextDays, range } from '../../../../shared/utils';
import { Field } from '../../../../core/models/models';

@Component({
  selector: 'app-phone-booking',
  templateUrl: './phone-booking.component.html',
  styleUrls: ['./phone-booking.component.css'],
})
export class PhoneBookingComponent {
  days = nextDays(14); hours = 1; name = ''; phone = ''; error = '';
  constructor(public c: OwnerContext, private store: StoreService, private toast: ToastService) {}
  approved(): Field[] { return this.c.fields().filter(f => f.status === 'approved'); }
  free(): number[] {
    const f = this.store.fieldById(this.c.phone.fieldId);
    return f ? range(f.openHour, f.closeHour).filter(h => this.store.slotState(f, this.c.phone.date, h) === 'free') : [];
  }
  close(): void { this.c.phone.open = false; }
  save(): void {
    const f = this.store.fieldById(this.c.phone.fieldId); const h = this.c.phone.hour;
    if (!f || h === null || !this.name) { this.error = 'اكتب اسم العميل واختر الموعد'; return; }
    const total = this.store.totalPrice(f, h, this.hours);
    const b = this.store.createBooking({ fieldId: f.id, userId: 'ext', userName: this.name, phone: this.phone, date: this.c.phone.date, startHour: h, hours: this.hours, total, deposit: 0, extras: [], source: 'phone', status: 'confirmed' });
    if (!b) { this.error = 'الموعد غير متاح بالكامل'; return; }
    this.toast.show('تم تسجيل الحجز ✔'); this.name = ''; this.phone = ''; this.close();
  }
}
