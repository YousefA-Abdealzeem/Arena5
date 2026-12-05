import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { User } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css'],
})
export class AdminUsersComponent {
  role = ''; q = '';
  constructor(public store: StoreService, private toast: ToastService) {}
  list(): User[] { return this.store.db.users.filter(u => (!this.role || u.role === this.role) && (!this.q || u.name.includes(this.q) || u.phone.includes(this.q))); }
  roleLabel(r: string): string { return r === 'user' ? 'لاعب' : r === 'owner' ? 'صاحب ملعب' : 'إدارة'; }
  set(u: User, s: User['status']): void { u.status = s; this.store.save(); this.toast.show('تم التحديث'); }
}
