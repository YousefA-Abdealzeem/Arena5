import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { OwnerContext } from '../../owner-context.service';
import { Payout } from '../../../../core/models/models';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-owner-earnings',
  templateUrl: './owner-earnings.component.html',
  styleUrls: ['./owner-earnings.component.css'],
})
export class OwnerEarningsComponent {
  constructor(public store: StoreService, private ctx: OwnerContext) {}
  ok() { return this.ctx.bookings().filter(b => ['confirmed', 'completed'].includes(b.status)); }
  total(): number { return this.ok().reduce((s, b) => s + b.total, 0); }
  bySource(s: 'online' | 'phone'): number { return this.ok().filter(b => b.source === s).reduce((x, b) => x + b.total, 0); }
  commission(): number { return this.ok().filter(b => b.source === 'online').length * this.store.db.settings.commissionPerBooking; }
  last7(): { label: string; value: number; pct: number }[] {
    const rows = [6, 5, 4, 3, 2, 1, 0].map(i => {
      const d = ymd(-i);
      return { label: i === 0 ? 'اليوم' : new Date(d + 'T00:00:00').toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric' }), value: this.ok().filter(b => b.date === d).reduce((s, b) => s + b.total, 0), pct: 0 };
    });
    const max = Math.max(1, ...rows.map(r => r.value));
    return rows.map(r => ({ ...r, pct: r.value / max * 100 }));
  }
  busy(): { hour: number; count: number; pct: number }[] {
    const m = new Map<number, number>();
    this.ctx.bookings().filter(b => b.status !== 'cancelled').forEach(b => m.set(b.startHour, (m.get(b.startHour) ?? 0) + 1));
    const arr = [...m.entries()].map(([hour, count]) => ({ hour, count, pct: 0 })).sort((a, b) => b.count - a.count).slice(0, 5);
    const max = Math.max(1, ...arr.map(a => a.count));
    return arr.map(a => ({ ...a, pct: a.count / max * 100 }));
  }
  topClients(): { name: string; count: number }[] {
    const m = new Map<string, number>();
    this.ctx.bookings().forEach(b => m.set(b.userName, (m.get(b.userName) ?? 0) + 1));
    return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }
  payouts(): Payout[] { return this.store.db.payouts.filter(p => p.ownerId === this.ctx.ownerId); }
}
