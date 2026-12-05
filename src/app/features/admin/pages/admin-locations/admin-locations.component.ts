import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { Governorate } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-locations',
  templateUrl: './admin-locations.component.html',
  styleUrls: ['./admin-locations.component.css'],
})
export class AdminLocationsComponent {
  newGov = ''; cityInput: Record<string, string> = {};
  constructor(public store: StoreService) {}
  count(g: Governorate): number { return this.store.db.fields.filter(f => f.governorate === g.name).length; }
  addGov(): void { if (!this.newGov) return; this.store.db.governorates.push({ id: this.store.uid('g'), name: this.newGov, cities: [], active: true }); this.newGov = ''; this.store.save(); }
  addCity(g: Governorate): void { const c = this.cityInput[g.id]; if (!c) return; g.cities.push(c); this.cityInput[g.id] = ''; this.store.save(); }
  removeCity(g: Governorate, c: string): void { g.cities = g.cities.filter(x => x !== c); this.store.save(); }
}
