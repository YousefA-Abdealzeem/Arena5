import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { Field } from '../../../../core/models/models';

@Component({
  selector: 'app-fields',
  templateUrl: './fields.component.html',
  styleUrls: ['./fields.component.css'],
})
export class FieldsComponent implements OnInit {
  gov = ''; city = ''; size = ''; sort = 'rating'; q = '';
  constructor(public store: StoreService, private route: ActivatedRoute) {}
  ngOnInit(): void {
    const p = this.route.snapshot.queryParamMap;
    this.gov = p.get('gov') ?? ''; this.city = p.get('city') ?? '';
  }
  cities(): string[] { return this.store.db.governorates.find(g => g.name === this.gov)?.cities ?? []; }
  list(): Field[] {
    return this.store.approvedFields()
      .filter(f => (!this.gov || f.governorate === this.gov) && (!this.city || f.city === this.city)
        && (!this.size || f.size === this.size) && (!this.q || f.name.includes(this.q)))
      .sort((a, b) => this.sort === 'price' ? a.priceDay - b.priceDay : (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating);
  }
}
