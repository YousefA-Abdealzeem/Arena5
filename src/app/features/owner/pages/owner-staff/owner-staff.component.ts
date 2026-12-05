import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Staff } from '../../../../core/models/models';

@Component({
  selector: 'app-owner-staff',
  templateUrl: './owner-staff.component.html',
  styleUrls: ['./owner-staff.component.css'],
})
export class OwnerStaffComponent {
  n: { name: string; phone: string; role: Staff['role'] } = { name: '', phone: '', role: 'مشرف' };
  constructor(public store: StoreService, private ctx: OwnerContext, private toast: ToastService) {}
  list(): Staff[] { return this.store.db.staff.filter(s => s.ownerId === this.ctx.ownerId); }
  add(): void {
    if (!this.n.name || !this.n.phone) return;
    this.store.db.staff.push({ id: this.store.uid('s'), ownerId: this.ctx.ownerId, ...this.n, active: true });
    this.store.save(); this.n = { name: '', phone: '', role: 'مشرف' }; this.toast.show('تمت إضافة الموظف');
  }
  remove(s: Staff): void { this.store.db.staff = this.store.db.staff.filter(x => x.id !== s.id); this.store.save(); }
}
