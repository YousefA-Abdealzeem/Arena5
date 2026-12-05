import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Team } from '../../../../core/models/models';

@Component({
  selector: 'app-my-team',
  templateUrl: './my-team.component.html',
  styleUrls: ['./my-team.component.css'],
})
export class MyTeamComponent {
  newName = ''; mName = ''; mPos = 'وسط';
  constructor(private store: StoreService, private auth: AuthService, private toast: ToastService) {}
  teams(): Team[] { return this.store.db.teams.filter(t => t.ownerId === this.auth.currentUser?.id); }
  create(): void {
    const u = this.auth.currentUser; if (!u || !this.newName) return;
    this.store.db.teams.push({ id: this.store.uid('team'), name: this.newName, ownerId: u.id, members: [{ name: u.name, position: u.position ?? 'وسط' }] });
    this.store.save(); this.newName = ''; this.toast.show('تم إنشاء الفريق');
  }
  remove(t: Team): void { if (confirm('حذف الفريق؟')) { this.store.db.teams = this.store.db.teams.filter(x => x.id !== t.id); this.store.save(); } }
  addMember(t: Team): void { if (!this.mName) return; t.members.push({ name: this.mName, position: this.mPos }); this.mName = ''; this.store.save(); }
  removeMember(t: Team, i: number): void { t.members.splice(i, 1); this.store.save(); }
}
