import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Match } from '../../../../core/models/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-matches',
  templateUrl: './matches.component.html',
  styleUrls: ['./matches.component.css'],
})
export class MatchesComponent {
  constructor(public store: StoreService, private auth: AuthService, private toast: ToastService, private router: Router) {}
  list(): Match[] { return this.store.db.matches.filter(m => m.status !== 'cancelled'); }
  joined(m: Match): boolean { return m.players.some(p => p.userId === this.auth.currentUser?.id); }
  join(m: Match): void {
    const u = this.auth.currentUser;
    if (!u) { this.router.navigate(['/auth/login']); return; }
    if (this.store.joinMatch(m.id, u)) this.toast.show('تم انضمامك للمباراة ✔');
  }
}
