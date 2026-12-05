import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Field } from '../../../../core/models/models';
import { range } from '../../../../shared/utils';

@Component({
  selector: 'app-owner-fields',
  templateUrl: './owner-fields.component.html',
  styleUrls: ['./owner-fields.component.css'],
})
export class OwnerFieldsComponent {
  adding = false; hrs = range(6, 24); hrsEnd = range(8, 25);
  nf = { name: '', gov: '', city: '', size: '5x5' as Field['size'] };
  constructor(public store: StoreService, public ctx: OwnerContext, private toast: ToastService) {}
  cities(): string[] { return this.store.db.governorates.find(g => g.name === this.nf.gov)?.cities ?? []; }
  save(f: Field): void {
    if (f.closeHour <= f.openHour) { this.toast.show('ساعة الإغلاق لازم تكون بعد الفتح', 'danger'); return; }
    this.store.save(); this.toast.show('تم حفظ الأسعار والمواعيد ✔');
  }
  add(): void {
    if (!this.nf.name || !this.nf.gov || !this.nf.city) { this.toast.show('املأ البيانات', 'danger'); return; }
    const s = this.store.db.settings;
    this.store.db.fields.push({
      id: this.store.uid('f'), ownerId: this.ctx.ownerId, name: this.nf.name, governorate: this.nf.gov, city: this.nf.city,
      address: '', phone: '', size: this.nf.size, surface: 'نجيلة صناعية', features: [], priceDay: 150, priceNight: 220,
      nightFrom: 18, openHour: 12, closeHour: 24, depositPercent: s.defaultDepositPercent, cancelHours: s.defaultCancelHours,
      status: 'pending', verified: false, featured: false, rating: 0, reviewsCount: 0, color: '#0b7a3e', closedSlots: [],
    });
    this.store.save(); this.adding = false; this.nf = { name: '', gov: '', city: '', size: '5x5' };
    this.toast.show('تم إرسال الملعب للمراجعة');
  }
}
