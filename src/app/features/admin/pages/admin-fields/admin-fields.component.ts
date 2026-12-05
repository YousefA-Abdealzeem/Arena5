import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Field } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-fields',
  templateUrl: './admin-fields.component.html',
  styleUrls: ['./admin-fields.component.css'],
})
export class AdminFieldsComponent {
  gov = ''; status = ''; q = '';
  constructor(public store: StoreService, private toast: ToastService) {}
  list(): Field[] { return this.store.db.fields.filter(f => (!this.gov || f.governorate === this.gov) && (!this.status || f.status === this.status) && (!this.q || f.name.includes(this.q))); }
  ownerName(f: Field): string { return this.store.db.users.find(u => u.id === f.ownerId)?.name ?? '—'; }
  set(f: Field, s: Field['status']): void { f.status = s; this.store.save(); this.toast.show('تم التحديث'); }
}
