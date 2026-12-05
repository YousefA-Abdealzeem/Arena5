import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Field } from '../../../../core/models/models';
import { nextDays, range } from '../../../../shared/utils';

@Component({
  selector: 'app-owner-calendar',
  templateUrl: './owner-calendar.component.html',
  styleUrls: ['./owner-calendar.component.css'],
})
export class OwnerCalendarComponent {
  days = nextDays(14); date = this.days[0].value; sel: { f: Field; h: number } | null = null;
  constructor(public store: StoreService, private ctx: OwnerContext, private toast: ToastService) {}
  fields(): Field[] { return this.ctx.fields().filter(f => f.status === 'approved'); }
  hours(): number[] {
    const fs = this.fields();
    return fs.length ? range(Math.min(...fs.map(f => f.openHour)), Math.max(...fs.map(f => f.closeHour))) : [];
  }
  state(f: Field, h: number): string { return this.store.slotState(f, this.date, h); }
  cellClass(f: Field, h: number): string {
    const b = this.store.bookingAt(f, this.date, h);
    return b ? b.source : this.state(f, h);
  }
  click(f: Field, h: number): void {
    const s = this.state(f, h);
    if (s === 'free' || s === 'closed') this.sel = { f, h };
    else if (s === 'booked') this.toast.show('الساعة محجوزة، تفاصيلها في صفحة الحجوزات', 'info');
  }
  book(): void { if (!this.sel) return; this.ctx.openPhone(this.sel.f.id, this.date, this.sel.h); this.sel = null; }
  toggleClose(): void {
    if (!this.sel) return;
    const key = `${this.date}|${this.sel.h}`; const f = this.sel.f;
    f.closedSlots = f.closedSlots.includes(key) ? f.closedSlots.filter(x => x !== key) : [...f.closedSlots, key];
    this.store.save(); this.sel = null;
  }
}
