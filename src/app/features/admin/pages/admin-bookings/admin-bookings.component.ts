import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { Booking } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-bookings',
  templateUrl: './admin-bookings.component.html',
  styleUrls: ['./admin-bookings.component.css'],
})
export class AdminBookingsComponent {
  status = ''; source = '';
  constructor(public store: StoreService) {}
  list(): Booking[] { return this.store.db.bookings.filter(b => (!this.status || b.status === this.status) && (!this.source || b.source === this.source)); }
}
