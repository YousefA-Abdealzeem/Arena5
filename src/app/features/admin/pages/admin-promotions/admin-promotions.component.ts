import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { ymd } from '../../../../core/data/seed';

@Component({
  selector: 'app-admin-promotions',
  templateUrl: './admin-promotions.component.html',
  styleUrls: ['./admin-promotions.component.css'],
})
export class AdminPromotionsComponent {
  n: { title: string; advertiser: string; type: 'ad' | 'featured'; price: number } = { title: '', advertiser: '', type: 'ad', price: 500 };
  constructor(public store: StoreService, private toast: ToastService) {}
  add(): void {
    if (!this.n.title) return;
    this.store.db.promotions.push({ id: this.store.uid('pr'), ...this.n, from: ymd(0), to: ymd(30), active: true });
    this.store.save(); this.n = { title: '', advertiser: '', type: 'ad', price: 500 }; this.toast.show('تمت الإضافة');
  }
  remove(id: string): void { this.store.db.promotions = this.store.db.promotions.filter(p => p.id !== id); this.store.save(); }
}
