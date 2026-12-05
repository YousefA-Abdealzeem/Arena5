import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';

@Component({
  selector: 'app-admin-tournaments',
  templateUrl: './admin-tournaments.component.html',
  styleUrls: ['./admin-tournaments.component.css'],
})
export class AdminTournamentsComponent {
  constructor(public store: StoreService) {}
  remove(id: string): void { if (confirm('حذف البطولة؟')) { this.store.db.tournaments = this.store.db.tournaments.filter(t => t.id !== id); this.store.save(); } }
}
