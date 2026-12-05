import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserRole } from '../models/models';
import { StoreService } from './store.service';

export interface RegisterPayload {
  name: string; phone: string; password: string; role: 'user' | 'owner';
  governorate: string; city: string; fieldName?: string;
}

export const HOME_BY_ROLE: Record<UserRole, string> = {
  user: '/home',
  owner: '/owner/dashboard',
  admin: '/admin/overview',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private subject = new BehaviorSubject<User | null>(this.stored());
  currentUser$ = this.subject.asObservable();

  constructor(private http: HttpClient, private router: Router, private store: StoreService) {}

  get currentUser(): User | null { return this.subject.value; }
  get userRole(): UserRole | null { return this.subject.value?.role ?? null; }
  get isAuthenticated(): boolean { return !!this.subject.value; }
  get accessToken(): string | null { return localStorage.getItem('access_token'); }

  private stored(): User | null {
    try {
      const raw = localStorage.getItem('current_user');
      return raw ? JSON.parse(raw) as User : null;
    } catch { return null; }
  }

  private persist(user: User, token: string): void {
    localStorage.setItem('current_user', JSON.stringify(user));
    localStorage.setItem('access_token', token);
    this.subject.next(user);
  }

  /** تسجيل الدخول برقم الموبايل أو الإيميل. في النسخة التجريبية كلمة السر 123456 */
  login(identifier: string, password: string): Observable<User> {
    if (!environment.useMock) {
      return this.http.post<{ accessToken: string; user: User }>(`${environment.apiUrl}/auth/login`, { identifier, password })
        .pipe(
          tap(r => this.persist({ ...r.user, role: r.user.role.toLowerCase() as UserRole }, r.accessToken)),
          tap(() => undefined)
        ) as unknown as Observable<User>;
    }
    const id = identifier.trim().toLowerCase();
    const u = this.store.db.users.find(x => x.phone === id || (x.email ?? '').toLowerCase() === id);
    if (!u || password !== '123456') return throwError(() => ({ message: 'بيانات الدخول غير صحيحة' }));
    if (u.status === 'blocked') return throwError(() => ({ message: 'هذا الحساب موقوف، تواصل مع الدعم' }));
    this.persist(u, 'mock-token-' + u.id);
    return of(u);
  }

  register(p: RegisterPayload): Observable<User> {
    if (!environment.useMock) {
      return this.http.post<{ accessToken: string; user: User }>(`${environment.apiUrl}/auth/register`, p)
        .pipe(tap(r => this.persist({ ...r.user, role: r.user.role.toLowerCase() as UserRole }, r.accessToken))) as unknown as Observable<User>;
    }
    if (this.store.db.users.some(u => u.phone === p.phone)) {
      return throwError(() => ({ message: 'رقم الموبايل مسجل من قبل' }));
    }
    const u: User = {
      id: this.store.uid(p.role === 'owner' ? 'o' : 'u'), name: p.name, phone: p.phone, role: p.role,
      governorate: p.governorate, city: p.city, points: 0, noShowCount: 0, status: 'active',
    };
    this.store.db.users.push(u);
    if (p.role === 'owner' && p.fieldName) {
      const s = this.store.db.settings;
      this.store.db.fields.push({
        id: this.store.uid('f'), ownerId: u.id, name: p.fieldName, governorate: p.governorate, city: p.city,
        address: '', phone: p.phone, size: '5x5', surface: 'نجيلة صناعية', features: [],
        priceDay: 150, priceNight: 220, nightFrom: 18, openHour: 12, closeHour: 24,
        depositPercent: s.defaultDepositPercent, cancelHours: s.defaultCancelHours,
        status: 'pending', verified: false, featured: false, rating: 0, reviewsCount: 0,
        color: '#0b7a3e', closedSlots: [],
      });
    }
    this.store.save();
    this.persist(u, 'mock-token-' + u.id);
    return of(u);
  }

  logout(): void {
    localStorage.removeItem('current_user');
    localStorage.removeItem('access_token');
    this.subject.next(null);
    this.router.navigate(['/auth/login']);
  }
}
