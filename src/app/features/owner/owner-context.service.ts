import { Injectable } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { StoreService } from '../../core/services/store.service';
import { Booking, Field } from '../../core/models/models';
import { ymd } from '../../core/data/seed';

/** بيانات مشتركة بين صفحات صاحب الملعب + حالة نافذة الحجز التليفوني */
@Injectable({ providedIn: 'root' })
export class OwnerContext {
  phone = { open: false, fieldId: '', date: ymd(0), hour: null as number | null };

  constructor(private auth: AuthService, public store: StoreService) {}

  get ownerId(): string { return this.auth.currentUser?.id ?? ''; }
  fields(): Field[] { return this.store.fieldsOf(this.ownerId); }
  bookings(): Booking[] { return this.store.bookingsOfOwner(this.ownerId); }
  fieldIds(): string[] { return this.fields().map(f => f.id); }

  openPhone(fieldId = '', date = ymd(0), hour: number | null = null): void {
    this.phone = { open: true, fieldId: fieldId || this.fields().find(f => f.status === 'approved')?.id || '', date, hour };
  }
}
