import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Field, User } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-approvals',
  templateUrl: './admin-approvals.component.html',
  styleUrls: ['./admin-approvals.component.css'],
})
export class AdminApprovalsComponent {
  constructor(private store: StoreService, private toast: ToastService) {}
  pending(): Field[] { return this.store.db.fields.filter(f => f.status === 'pending'); }
  owner(f: Field): User | undefined { return this.store.db.users.find(u => u.id === f.ownerId); }
  set(f: Field, s: Field['status']): void { f.status = s; this.store.save(); this.toast.show(s === 'approved' ? 'تمت الموافقة ✔' : 'تم الرفض', s === 'approved' ? 'success' : 'info'); }
  docs() {
    const out: { owner: string; ownerId: string; doc: import('../../../../core/models/models').VerificationDoc }[] = [];
    Object.entries(this.store.db.verification).forEach(([oid, list]) => list.filter(d => d.status === 'pending')
      .forEach(doc => out.push({ owner: this.store.db.users.find(u => u.id === oid)?.name ?? oid, ownerId: oid, doc })));
    return out;
  }
  approveDoc(d: { status: string }): void {
    d.status = 'approved'; this.store.save();
    this.store.db.fields.forEach(f => {
      const docs = this.store.db.verification[f.ownerId] ?? [];
      f.verified = docs.length > 0 && docs.every(x => x.status === 'approved');
    });
    this.store.save(); this.toast.show('تم اعتماد المستند');
  }
}
