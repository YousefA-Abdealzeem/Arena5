import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Field } from '../../../../core/models/models';

const ALL_FEATURES = ['إضاءة', 'كافيتيريا', 'حمامات', 'موقف سيارات', 'مدرجات', 'مياه', 'غرف تبديل', 'واي فاي'];

@Component({
  selector: 'app-owner-profile',
  templateUrl: './owner-profile.component.html',
  styleUrls: ['./owner-profile.component.css'],
})
export class OwnerProfileComponent {
  fid = ''; all = ALL_FEATURES;
  constructor(public store: StoreService, public ctx: OwnerContext, private toast: ToastService) {}
  field(): Field | undefined { return this.ctx.fields().find(f => f.id === this.fid) ?? this.ctx.fields()[0]; }
  cities(f: Field): string[] { return this.store.db.governorates.find(g => g.name === f.governorate)?.cities ?? []; }
  toggle(f: Field, x: string): void { f.features = f.features.includes(x) ? f.features.filter(y => y !== x) : [...f.features, x]; }
  save(): void { this.store.save(); this.toast.show('تم حفظ بيانات الملعب ✔'); }
  uploaded(): void { this.toast.show('تم اختيار الصور (محاكاة)', 'info'); }
}
