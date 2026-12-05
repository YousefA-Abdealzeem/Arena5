import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StoreService } from '../../../../core/services/store.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { nextDays, range } from '../../../../shared/utils';

@Component({
  selector: 'app-match-new',
  templateUrl: './match-new.component.html',
  styleUrls: ['./match-new.component.css'],
})
export class MatchNewComponent {
  days = nextDays(7); fieldId = ''; date = this.days[0].value; start: number | null = null; hours = 1;
  needed = 10; level = 'متوسط'; note = ''; error = ''; fromBooking = '';
  constructor(public store: StoreService, private auth: AuthService, private router: Router, route: ActivatedRoute, private toast: ToastService) {
    const bid = route.snapshot.queryParamMap.get('booking');
    const b = store.db.bookings.find(x => x.id === bid);
    if (b) { this.fromBooking = b.id; this.fieldId = b.fieldId; this.date = b.date; this.start = b.startHour; this.hours = b.hours; }
  }
  freeHours(): number[] {
    const f = this.store.fieldById(this.fieldId);
    return f ? range(f.openHour, f.closeHour).filter(h => this.store.slotState(f, this.date, h) === 'free') : [];
  }
  perPlayer(): number {
    const f = this.store.fieldById(this.fieldId);
    if (!f || this.start === null || !this.needed) return 0;
    return Math.ceil(this.store.totalPrice(f, this.start, this.hours) / this.needed);
  }
  create(): void {
    const u = this.auth.currentUser; const f = this.store.fieldById(this.fieldId);
    if (!u || !f || this.start === null) { this.error = 'اختر الملعب والموعد'; return; }
    if (!this.fromBooking) {
      const total = this.store.totalPrice(f, this.start, this.hours);
      const b = this.store.createBooking({ fieldId: f.id, userId: u.id, userName: u.name, phone: u.phone, date: this.date, startHour: this.start, hours: this.hours, total, deposit: Math.round(total * f.depositPercent / 100), extras: [], source: 'online', status: 'confirmed' });
      if (!b) { this.error = 'هذا الموعد غير متاح بالكامل'; return; }
    }
    const m = this.store.addMatch({ fieldId: f.id, creatorId: u.id, creatorName: u.name, date: this.date, startHour: this.start, hours: this.hours, needed: this.needed, level: this.level, pricePerPlayer: this.perPlayer(), players: [{ userId: u.id, name: u.name }], status: 'open', note: this.note });
    this.toast.show('تم إنشاء المباراة ✔');
    this.router.navigate(['/home/matches', m.id]);
  }
}
