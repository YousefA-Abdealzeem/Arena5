import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { Booking, Field } from '../../../../core/models/models';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-admin-overview',
  templateUrl: './admin-overview.component.html',
  styleUrls: ['./admin-overview.component.css'],
})
export class AdminOverviewComponent {
  constructor(public store: StoreService) {}
  approved(): number { return this.store.approvedFields().length; }
  players(): number { return this.store.db.users.filter(u => u.role === 'user').length; }
  today(): number { return this.store.db.bookings.filter(b => b.date === ymd(0) && b.status !== 'cancelled').length; }
  commission(): number { return this.store.db.bookings.filter(b => b.source === 'online' && ['confirmed', 'completed'].includes(b.status)).length * this.store.db.settings.commissionPerBooking; }
  pendingFields(): Field[] { return this.store.db.fields.filter(f => f.status === 'pending'); }
  openComplaints(): number { return this.store.db.complaints.filter(c => c.status === 'open').length; }
  pendingReviews(): number { return this.store.db.reviews.filter(r => r.status === 'pending').length; }
  recent(): Booking[] { return this.store.db.bookings.slice(0, 6); }
}
