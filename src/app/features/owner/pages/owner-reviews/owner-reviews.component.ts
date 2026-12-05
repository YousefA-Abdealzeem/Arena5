import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { OwnerContext } from '../../owner-context.service';
import { Review } from '../../../../core/models/models';

@Component({
  selector: 'app-owner-reviews',
  templateUrl: './owner-reviews.component.html',
  styleUrls: ['./owner-reviews.component.css'],
})
export class OwnerReviewsComponent {
  constructor(public store: StoreService, public ctx: OwnerContext) {}
  list(): Review[] { return this.store.db.reviews.filter(r => this.ctx.fieldIds().includes(r.fieldId)); }
}
