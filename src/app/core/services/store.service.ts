import { Injectable } from '@angular/core';
import {
  Booking, Db, Field, Match, Offer, Review, Tournament, User
} from '../models/models';
import { buildSeed, ymd } from '../data/seed';

const KEY = 'goalna_db_v1';

/**
 * قاعدة بيانات وهمية محفوظة في المتصفح (localStorage).
 * عند ربط الباك إند الحقيقي: استبدل كل دالة هنا باستدعاء HttpClient.
 */
@Injectable({ providedIn: 'root' })
export class StoreService {
  db: Db = this.load();

  private load(): Db {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as Db;
    } catch { /* ignore */ }
    return buildSeed();
  }

  save(): void {
    try { localStorage.setItem(KEY, JSON.stringify(this.db)); } catch { /* ignore */ }
  }

  reset(): void {
    this.db = buildSeed();
    this.save();
  }

  uid(prefix: string): string {
    return prefix + Math.random().toString(36).slice(2, 8);
  }

  // ---------------- Fields ----------------
  fieldById(id: string | null | undefined): Field | undefined {
    return this.db.fields.find(f => f.id === id);
  }
  fieldName(id: string): string { return this.fieldById(id)?.name ?? '—'; }
  approvedFields(): Field[] { return this.db.fields.filter(f => f.status === 'approved'); }
  fieldsOf(ownerId: string): Field[] { return this.db.fields.filter(f => f.ownerId === ownerId); }

  hourPrice(f: Field, hour: number, date?: string): number {
    let p = hour >= f.nightFrom ? f.priceNight : f.priceDay;
    const offer = this.db.offers.find(o => o.fieldId === f.id && o.active && hour >= o.fromHour && hour < o.toHour);
    if (offer) p = Math.round(p * (100 - offer.discountPercent) / 100);
    return p;
  }

  totalPrice(f: Field, start: number, hours: number): number {
    let t = 0;
    for (let h = start; h < start + hours; h++) t += this.hourPrice(f, h);
    return t;
  }

  slotState(f: Field, date: string, hour: number): 'free' | 'booked' | 'closed' | 'past' {
    if (f.closedSlots.includes(`${date}|${hour}`)) return 'closed';
    const now = new Date();
    if (date === ymd(0) && hour <= now.getHours()) return 'past';
    if (date < ymd(0)) return 'past';
    const taken = this.db.bookings.some(b =>
      b.fieldId === f.id && b.date === date && !['cancelled', 'noshow'].includes(b.status) &&
      hour >= b.startHour && hour < b.startHour + b.hours);
    return taken ? 'booked' : 'free';
  }

  bookingAt(f: Field, date: string, hour: number): Booking | undefined {
    return this.db.bookings.find(b =>
      b.fieldId === f.id && b.date === date && !['cancelled', 'noshow'].includes(b.status) &&
      hour >= b.startHour && hour < b.startHour + b.hours);
  }

  freeHoursCount(f: Field, date: string): number {
    let n = 0;
    for (let h = f.openHour; h < f.closeHour; h++) if (this.slotState(f, date, h) === 'free') n++;
    return n;
  }

  // ---------------- Bookings ----------------
  createBooking(p: Omit<Booking, 'id' | 'createdAt'>): Booking | null {
    const f = this.fieldById(p.fieldId);
    if (!f) return null;
    for (let h = p.startHour; h < p.startHour + p.hours; h++) {
      if (this.slotState(f, p.date, h) !== 'free') return null;
    }
    const b: Booking = { ...p, id: this.uid('b'), createdAt: ymd(0) };
    this.db.bookings.unshift(b);
    this.save();
    return b;
  }

  setBookingStatus(id: string, status: Booking['status']): void {
    const b = this.db.bookings.find(x => x.id === id);
    if (!b) return;
    b.status = status;
    if (status === 'noshow') {
      const u = this.db.users.find(x => x.id === b.userId);
      if (u) {
        u.noShowCount++;
        if (u.noShowCount >= this.db.settings.maxNoShow) u.status = 'blocked';
      }
    }
    if (status === 'completed') {
      const u = this.db.users.find(x => x.id === b.userId);
      if (u) u.points += 10;
    }
    this.save();
  }

  /** صاحب الملعب بيراجع التحويل: تأكيد (الحجز يبقى مؤكد) أو رفض (الحجز يتلغي والساعة ترجع متاحة) */
reviewPayment(id: string, approve: boolean): void {
  const b = this.db.bookings.find(x => x.id === id);
  if (!b || !b.payment) return;
  b.payment.status = approve ? 'verified' : 'rejected';
  b.status = approve ? 'confirmed' : 'cancelled';
  this.save();
}

/** إلغاء من اللاعب: لو الإلغاء في الميعاد المجاني المبلغ يترد كامل */
cancelBooking(id: string, refund: boolean): void {
  const b = this.db.bookings.find(x => x.id === id);
  if (!b) return;
  b.status = 'cancelled';
  if (refund && b.payment && b.payment.status !== 'rejected') b.payment.status = 'refunded';
  this.save();
}

  bookingsOfOwner(ownerId: string): Booking[] {
    const ids = this.fieldsOf(ownerId).map(f => f.id);
    return this.db.bookings.filter(b => ids.includes(b.fieldId));
  }

  revenue(bookings: Booking[]): number {
    return bookings.filter(b => ['confirmed', 'completed'].includes(b.status))
      .reduce((s, b) => s + b.total, 0);
  }

  // ---------------- Matches ----------------
  joinMatch(matchId: string, user: User): boolean {
    const m = this.db.matches.find(x => x.id === matchId);
    if (!m || m.status !== 'open' || m.players.some(p => p.userId === user.id)) return false;
    m.players.push({ userId: user.id, name: user.name });
    if (m.players.length >= m.needed) m.status = 'full';
    this.save();
    return true;
  }

  leaveMatch(matchId: string, userId: string): void {
    const m = this.db.matches.find(x => x.id === matchId);
    if (!m) return;
    m.players = m.players.filter(p => p.userId !== userId);
    if (m.status === 'full') m.status = 'open';
    this.save();
  }

  addMatch(m: Omit<Match, 'id'>): Match {
    const nm: Match = { ...m, id: this.uid('m') };
    this.db.matches.unshift(nm);
    this.save();
    return nm;
  }

  // ---------------- Tournaments ----------------
  tournamentById(id: string | null): Tournament | undefined {
    return this.db.tournaments.find(t => t.id === id);
  }

  standings(t: Tournament): { team: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number }[] {
    const map = new Map<string, { team: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number }>();
    t.teams.forEach(x => map.set(x.name, { team: x.name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }));
    t.fixtures.filter(f => f.scoreA !== null && f.scoreB !== null).forEach(f => {
      const a = map.get(f.teamA); const b = map.get(f.teamB);
      if (!a || !b) return;
      const sa = f.scoreA as number; const sb = f.scoreB as number;
      a.p++; b.p++; a.gf += sa; a.ga += sb; b.gf += sb; b.ga += sa;
      if (sa > sb) { a.w++; b.l++; a.pts += 3; }
      else if (sa < sb) { b.w++; a.l++; b.pts += 3; }
      else { a.d++; b.d++; a.pts++; b.pts++; }
    });
    return [...map.values()].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga));
  }

  // ---------------- Reviews / Offers ----------------
  reviewsOf(fieldId: string, onlyApproved = true): Review[] {
    return this.db.reviews.filter(r => r.fieldId === fieldId && (!onlyApproved || r.status === 'approved'));
  }

  offersOf(fieldId: string): Offer[] { return this.db.offers.filter(o => o.fieldId === fieldId); }

  recalcRating(fieldId: string): void {
    const f = this.fieldById(fieldId);
    if (!f) return;
    const rs = this.reviewsOf(fieldId);
    f.reviewsCount = rs.length;
    f.rating = rs.length ? Math.round(rs.reduce((s, r) => s + r.rating, 0) / rs.length * 10) / 10 : 0;
  }
}
