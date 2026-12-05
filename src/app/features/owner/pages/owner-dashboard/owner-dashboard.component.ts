import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { OwnerContext } from '../../owner-context.service';
import { Booking } from '../../../../core/models/models';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-owner-dashboard',
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.css'],
})
export class OwnerDashboardComponent {
  todayDate = ymd(0);
  constructor(public store: StoreService, public ctx: OwnerContext) {}
  today(): Booking[] { return this.ctx.bookings().filter(b => b.date === this.todayDate && b.status !== 'cancelled').sort((a, b) => a.startHour - b.startHour); }
  pending(): number { return this.ctx.bookings().filter(b => b.status === 'pending').length; }
  freeToday(): number { return this.ctx.fields().filter(f => f.status === 'approved').reduce((s, f) => s + this.store.freeHoursCount(f, this.todayDate), 0); }
  notes(): string[] {
    const n: string[] = [];
    const p = this.pending(); if (p) n.push(`لديك ${p} حجز ينتظر التأكيد`);
    const r = this.store.db.reviews.filter(x => this.ctx.fieldIds().includes(x.fieldId) && x.status === 'pending').length;
    if (r) n.push(`${r} تقييم جديد قيد المراجعة`);
    if (this.ctx.fields().some(f => f.status === 'pending')) n.push('ملعبك قيد المراجعة من الإدارة');
    return n.length ? n : ['لا توجد إشعارات جديدة'];
  }
}
