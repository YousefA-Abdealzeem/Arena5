import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';

@Component({
  selector: 'app-admin-analytics',
  templateUrl: './admin-analytics.component.html',
  styleUrls: ['./admin-analytics.component.css'],
})
export class AdminAnalyticsComponent {
  constructor(private store: StoreService) {}
  private rows(map: Map<string, number>): { label: string; value: number; pct: number }[] {
    const arr = [...map.entries()].map(([label, value]) => ({ label, value, pct: 0 })).sort((a, b) => b.value - a.value).slice(0, 6);
    const max = Math.max(1, ...arr.map(a => a.value));
    return arr.map(a => ({ ...a, pct: a.value / max * 100 }));
  }
  byGov() { const m = new Map<string, number>(); this.store.db.bookings.forEach(b => { const g = this.store.fieldById(b.fieldId)?.governorate ?? '—'; m.set(g, (m.get(g) ?? 0) + 1); }); return this.rows(m); }
  byField() { const m = new Map<string, number>(); this.store.db.bookings.forEach(b => m.set(this.store.fieldName(b.fieldId), (m.get(this.store.fieldName(b.fieldId)) ?? 0) + 1)); return this.rows(m); }
  byStatus() { const lbl: Record<string, string> = { pending: 'قيد التأكيد', confirmed: 'مؤكد', completed: 'تم اللعب', noshow: 'لم يحضر', cancelled: 'ملغي' }; const m = new Map<string, number>(); this.store.db.bookings.forEach(b => m.set(lbl[b.status] ?? b.status, (m.get(lbl[b.status] ?? b.status) ?? 0) + 1)); return this.rows(m); }
  bySource() { const m = new Map<string, number>(); this.store.db.bookings.forEach(b => m.set(b.source === 'online' ? 'أونلاين' : 'تليفوني', (m.get(b.source === 'online' ? 'أونلاين' : 'تليفوني') ?? 0) + 1)); return this.rows(m); }
}
