import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { User } from '../../../../core/models/models';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent {
  u: User | null;
  constructor(public store: StoreService, private auth: AuthService, private toast: ToastService) {
    this.u = store.db.users.find(x => x.id === auth.currentUser?.id) ?? null;
  }
  cities(me: User): string[] { return this.store.db.governorates.find(g => g.name === me.governorate)?.cities ?? []; }
  bookingsCount(): number { return this.store.db.bookings.filter(b => b.userId === this.u?.id).length; }
  commitment(me: User): number { return Math.max(0, 100 - me.noShowCount * 15); }
  save(me: User): void { this.store.save(); localStorage.setItem('current_user', JSON.stringify(me)); this.toast.show('تم الحفظ ✔'); }
}
