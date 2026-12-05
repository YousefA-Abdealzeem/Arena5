import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Field } from '../../../../core/models/models';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-field-details',
  templateUrl: './field-details.component.html',
  styleUrls: ['./field-details.component.css'],
})
export class FieldDetailsComponent {
  field?: Field; today = ymd(0); rate = 5; comment = '';
  constructor(route: ActivatedRoute, public store: StoreService, public auth: AuthService, private toast: ToastService) {
    this.field = store.fieldById(route.snapshot.paramMap.get('id'));
  }
  encode(s: string): string { return encodeURIComponent(s); }
  stars(n: number): string { return '★'.repeat(n) + '☆'.repeat(5 - n); }
  reviews() { return this.field ? this.store.reviewsOf(this.field.id) : []; }
  offers() { return this.field ? this.store.offersOf(this.field.id).filter(o => o.active) : []; }
  addReview(f: Field): void {
    const u = this.auth.currentUser;
    if (!u || !this.comment) return;
    this.store.db.reviews.unshift({ id: this.store.uid('r'), fieldId: f.id, userId: u.id, userName: u.name, rating: this.rate, comment: this.comment, date: ymd(0), status: 'pending' });
    this.store.save(); this.comment = '';
    this.toast.show('شكرًا! تقييمك قيد المراجعة');
  }
}
