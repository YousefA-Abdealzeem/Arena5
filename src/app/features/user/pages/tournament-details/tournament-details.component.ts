import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Team, Tournament } from '../../../../core/models/models';

@Component({
  selector: 'app-tournament-details',
  templateUrl: './tournament-details.component.html',
  styleUrls: ['./tournament-details.component.css'],
})
export class TournamentDetailsComponent {
  t?: Tournament; teamId = '';
  constructor(route: ActivatedRoute, public store: StoreService, private auth: AuthService, private toast: ToastService, private router: Router) {
    this.t = store.tournamentById(route.snapshot.paramMap.get('id'));
  }
  myTeams(): Team[] { return this.store.db.teams.filter(x => x.ownerId === this.auth.currentUser?.id); }
  register(t: Tournament): void {
    const u = this.auth.currentUser; const team = this.store.db.teams.find(x => x.id === this.teamId);
    if (!u) { this.router.navigate(['/auth/login']); return; }
    if (!team || t.teams.some(x => x.id === team.id)) { this.toast.show('الفريق مسجل بالفعل', 'danger'); return; }
    t.teams.push({ id: team.id, name: team.name, captain: u.name });
    this.store.save(); this.toast.show('تم تسجيل فريقك ✔');
  }
}
