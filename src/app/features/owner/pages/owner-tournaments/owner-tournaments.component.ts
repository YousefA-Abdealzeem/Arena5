import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { Tournament } from '../../../../core/models/models';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-owner-tournaments',
  templateUrl: './owner-tournaments.component.html',
  styleUrls: ['./owner-tournaments.component.css'],
})
export class OwnerTournamentsComponent {
  n = { name: '', fieldId: '', startDate: ymd(14), fee: 500, maxTeams: 8, prize: '' };
  constructor(public store: StoreService, public ctx: OwnerContext, public toast: ToastService) {}
  list(): Tournament[] { return this.store.db.tournaments.filter(t => this.ctx.fieldIds().includes(t.fieldId)); }
  create(): void {
    if (!this.n.name || !this.n.fieldId) { this.toast.show('اكتب الاسم واختر الملعب', 'danger'); return; }
    this.store.db.tournaments.unshift({ id: this.store.uid('t'), organizerId: this.ctx.ownerId, ...this.n, teams: [], status: 'registration', fixtures: [] });
    this.store.save(); this.toast.show('تم إنشاء البطولة ✔');
    this.n = { name: '', fieldId: '', startDate: ymd(14), fee: 500, maxTeams: 8, prize: '' };
  }
  draw(t: Tournament): void {
    const names = t.teams.map(x => x.name).sort(() => Math.random() - 0.5);
    const fx: Tournament['fixtures'] = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      fx.push({ id: this.store.uid('x'), round: 'دوري', teamA: names[i], teamB: names[j], scoreA: null, scoreB: null });
    }
    t.fixtures = fx; t.status = 'ongoing'; this.store.save(); this.toast.show('تمت القرعة وإنشاء الجدول ✔');
  }
}
