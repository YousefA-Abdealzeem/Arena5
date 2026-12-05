import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Offer } from '../../../../core/models/models';
import { range } from '../../../../shared/utils';

const TEMPLATES = [
  { title: 'عرض الصباح', discount: 20, from: 10, to: 16, days: 'كل الأيام' },
  { title: 'خصم منتصف الأسبوع', discount: 15, from: 12, to: 22, days: 'الأحد - الأربعاء' },
  { title: 'عرض الحجز الشهري', discount: 10, from: 12, to: 24, days: 'حجز ثابت أسبوعي' },
];

@Component({
  selector: 'app-owner-offers',
  templateUrl: './owner-offers.component.html',
  styleUrls: ['./owner-offers.component.css'],
})
export class OwnerOffersComponent {
  hrs = range(6, 25); templates = TEMPLATES;
  n = { fieldId: '', from: 10, to: 16, discount: 20, title: '' };
  constructor(public store: StoreService, public ctx: OwnerContext, private toast: ToastService) {}
  offers(): Offer[] { return this.store.db.offers.filter(o => this.ctx.fieldIds().includes(o.fieldId)); }
  use(t: { title: string; discount: number; from: number; to: number }): void { this.n = { ...this.n, title: t.title, discount: t.discount, from: t.from, to: t.to }; }
  used(o: Offer): number {
    return this.store.db.bookings.filter(b => b.fieldId === o.fieldId && b.startHour >= o.fromHour && b.startHour < o.toHour && ['confirmed', 'completed'].includes(b.status)).length;
  }
  create(): void {
    if (!this.n.fieldId || !this.n.title || this.n.to <= this.n.from) { this.toast.show('أكمل بيانات العرض', 'danger'); return; }
    this.store.db.offers.push({ id: this.store.uid('of'), fieldId: this.n.fieldId, title: this.n.title, discountPercent: this.n.discount, fromHour: this.n.from, toHour: this.n.to, days: 'كل الأيام', active: true });
    this.store.save(); this.toast.show('تم نشر العرض ✔');
  }
  remove(o: Offer): void { this.store.db.offers = this.store.db.offers.filter(x => x.id !== o.id); this.store.save(); }
}
