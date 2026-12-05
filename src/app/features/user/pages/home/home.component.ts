import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { I18nService } from '../../../../core/services/i18n.service';
import { Tournament } from '../../../../core/models/models';

const GOV_ICONS: Record<string, string> = {
  'أسيوط': 'location_city', 'المنيا': 'apartment', 'سوهاج': 'domain', 'قنا': 'wb_sunny',
  'الأقصر': 'temple_hindu', 'أسوان': 'explore', 'بني سويف': 'holiday_village',
};

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  gov = ''; city = ''; date = new Date().toISOString().slice(0, 10);
  constructor(public store: StoreService, private router: Router, public i18n: I18nService) {}
  govs() { return this.store.db.governorates.filter(g => g.active); }
  cities(): string[] { return this.store.db.governorates.find(g => g.name === this.gov)?.cities ?? []; }
  govIcon(name: string): string { return GOV_ICONS[name] ?? 'location_on'; }
  govCount(name: string): number { return this.store.approvedFields().filter(f => f.governorate === name).length; }
  featured() { return this.store.approvedFields().filter(f => f.featured).concat(this.store.approvedFields().filter(f => !f.featured)).slice(0, 3); }
  matches() { return this.store.db.matches.filter(m => m.status === 'open').slice(0, 6); }
  tournaments(): Tournament[] { return this.store.db.tournaments.filter(t => t.status !== 'finished').slice(0, 2); }
  spotsLeft(t: Tournament): number { return t.maxTeams - t.teams.length; }
  search(): void { this.router.navigate(['/home/fields'], { queryParams: { gov: this.gov || null, city: this.city || null } }); }
  byGov(name: string): void { this.router.navigate(['/home/fields'], { queryParams: { gov: name } }); }
}
