import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';

@Component({
  selector: 'app-admin-finance',
  templateUrl: './admin-finance.component.html',
  styleUrls: ['./admin-finance.component.css'],
})
export class AdminFinanceComponent {
  constructor(public store: StoreService) {}
  online() { return this.store.db.bookings.filter(b => b.source === 'online' && ['confirmed', 'completed'].includes(b.status)); }
  onlineCount(): number { return this.online().length; }
  commission(): number { return this.onlineCount() * this.store.db.settings.commissionPerBooking; }
  ads(): number { return this.store.db.promotions.filter(p => p.active).reduce((s, p) => s + p.price, 0); }
  perField(): { name: string; count: number }[] { return this.store.db.fields.map(f => ({ name: f.name, count: this.online().filter(b => b.fieldId === f.id).length })).filter(r => r.count); }
  ownerName(id: string): string { return this.store.db.users.find(u => u.id === id)?.name ?? id; }
}
