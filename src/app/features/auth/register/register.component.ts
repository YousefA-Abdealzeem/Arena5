import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, HOME_BY_ROLE } from '../../../core/services/auth.service';
import { StoreService } from '../../../core/services/store.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  role: 'user' | 'owner' = 'user';
  name = ''; phone = ''; password = ''; governorate = ''; city = ''; fieldName = ''; error = '';
  loading = false; show = false; shaking = false;
  sparks: number[][] = [[8, 4, 14, 0], [18, 3, 11, 3], [29, 5, 17, 6], [41, 3, 12, 1], [52, 4, 15, 8], [63, 3, 10, 4], [72, 5, 16, 2], [83, 3, 13, 7], [92, 4, 12, 5], [35, 2, 18, 9], [58, 2, 14, 11], [77, 2, 15, 10]];
  constructor(private auth: AuthService, private router: Router, public store: StoreService) {}

  cities(): string[] { return this.store.db.governorates.find(g => g.name === this.governorate)?.cities ?? []; }

  /** قوة كلمة السر 0–4 */
  strength(): number {
    const p = this.password; let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 9) s++;
    if (/[A-Za-z]/.test(p) && /\d/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p) || (/[A-Z]/.test(p) && /[a-z]/.test(p))) s++;
    return Math.min(4, s);
  }
  strengthLabel(): string { return ['ضعيفة جدًا', 'ضعيفة', 'متوسطة', 'قوية', 'قوية جدًا'][this.strength()]; }

  private shake(): void { this.shaking = true; setTimeout(() => (this.shaking = false), 520); }

  submit(): void {
    this.error = '';
    if (!this.name || !this.phone || !this.password || !this.governorate || !this.city) { this.error = 'من فضلك املأ كل البيانات'; this.shake(); return; }
    if (this.role === 'owner' && !this.fieldName) { this.error = 'اكتب اسم الملعب'; this.shake(); return; }
    this.loading = true;
    this.auth.register({
      name: this.name, phone: this.phone, password: this.password, role: this.role,
      governorate: this.governorate, city: this.city, fieldName: this.fieldName,
    }).subscribe({
      next: u => { this.loading = false; this.router.navigateByUrl(HOME_BY_ROLE[u.role]); },
      error: e => { this.loading = false; this.error = e?.message ?? 'حدث خطأ'; this.shake(); },
    });
  }
}