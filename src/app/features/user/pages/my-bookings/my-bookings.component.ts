import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Booking } from '../../../../core/models/models';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css'],
})
export class MyBookingsComponent {
  tab: 'up' | 'past' = 'up';
  constructor(public store: StoreService, private auth: AuthService, private toast: ToastService) {}
  mine(): Booking[] { return this.store.db.bookings.filter(b => b.userId === this.auth.currentUser?.id); }
  isUpcoming(b: Booking): boolean { return b.date >= ymd(0) && ['pending', 'confirmed'].includes(b.status); }
  list(): Booking[] {
    return this.mine().filter(b => this.tab === 'up' ? this.isUpcoming(b) : !this.isUpcoming(b))
      .sort((a, b) => this.tab === 'up' ? (a.date + a.startHour).localeCompare(b.date + b.startHour) : b.date.localeCompare(a.date));
  }
  canCancel(b: Booking): boolean { return this.isUpcoming(b); }
  hoursLeft(b: Booking): number {
    return (new Date(b.date + 'T00:00:00').getTime() + b.startHour * 3600000 - Date.now()) / 3600000;
  }
  cancel(b: Booking): void {
    const f = this.store.fieldById(b.fieldId);
    const free = f ? this.hoursLeft(b) >= f.cancelHours : false;
    const msg = free ? 'إلغاء مجاني وسيتم رد العربون. هل أنت متأكد؟' : 'الإلغاء متأخر وسيضيع العربون. هل أنت متأكد؟';
    if (!confirm(msg)) return;
    this.store.setBookingStatus(b.id, 'cancelled');
    this.toast.show(free ? 'تم الإلغاء ورد العربون' : 'تم الإلغاء', 'info');
  }
}
