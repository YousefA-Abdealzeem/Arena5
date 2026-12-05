import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Review } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-reviews',
  templateUrl: './admin-reviews.component.html',
  styleUrls: ['./admin-reviews.component.css'],
})
export class AdminReviewsComponent {
  constructor(public store: StoreService, private toast: ToastService) {}
  set(r: Review, s: Review['status']): void { r.status = s; this.store.recalcRating(r.fieldId); this.store.save(); this.toast.show('تم التحديث'); }
}
