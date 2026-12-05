import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Booking } from '../../../../core/models/models';

@Component({
  selector: 'app-owner-bookings',
  templateUrl: './owner-bookings.component.html',
  styleUrls: ['./owner-bookings.component.css'],
})
export class OwnerBookingsComponent {
  status = ''; date = ''; q = '';
  constructor(public store: StoreService, private ctx: OwnerContext, private toast: ToastService) {}
  list(): Booking[] {
    return this.ctx.bookings()
      .filter(b => (!this.status || b.status === this.status) && (!this.date || b.date === this.date)
        && (!this.q || b.userName.includes(this.q) || b.phone.includes(this.q)))
      .sort((a, b) => (b.date + String(b.startHour).padStart(2, '0')).localeCompare(a.date + String(a.startHour).padStart(2, '0')));
  }
  noShows(b: Booking): number { return this.store.db.users.find(u => u.id === b.userId)?.noShowCount ?? 0; }
  set(b: Booking, s: Booking['status']): void { this.store.setBookingStatus(b.id, s); this.toast.show('تم التحديث'); }
}
