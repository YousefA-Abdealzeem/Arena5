import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Match } from '../../../../core/models/models';

@Component({
  selector: 'app-match-details',
  templateUrl: './match-details.component.html',
  styleUrls: ['./match-details.component.css'],
})
export class MatchDetailsComponent {
  match?: Match;
  constructor(route: ActivatedRoute, public store: StoreService, public auth: AuthService, private toast: ToastService, private router: Router) {
    this.match = store.db.matches.find(m => m.id === route.snapshot.paramMap.get('id'));
  }
  joined(m: Match): boolean { return m.players.some(p => p.userId === this.auth.currentUser?.id); }
  join(m: Match): void {
    const u = this.auth.currentUser;
    if (!u) { this.router.navigate(['/auth/login']); return; }
    if (this.store.joinMatch(m.id, u)) this.toast.show('تم انضمامك ✔');
  }
  leave(m: Match): void { this.store.leaveMatch(m.id, this.auth.currentUser?.id ?? ''); this.toast.show('تم الانسحاب', 'info'); }
}
