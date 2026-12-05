import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, HOME_BY_ROLE } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  identifier = ''; password = ''; error = ''; loading = false; show = false; shaking = false;
  /** جزيئات الخلفية: [موضع x%, الحجم px, المدة s, التأخير s] */
  sparks: number[][] = [[8, 4, 14, 0], [18, 3, 11, 3], [29, 5, 17, 6], [41, 3, 12, 1], [52, 4, 15, 8], [63, 3, 10, 4], [72, 5, 16, 2], [83, 3, 13, 7], [92, 4, 12, 5], [35, 2, 18, 9], [58, 2, 14, 11], [77, 2, 15, 10]];
  constructor(private auth: AuthService, private router: Router) {}

  fill(phone: string): void { this.identifier = phone; this.password = '123456'; this.error = ''; }

  private shake(): void { this.shaking = true; setTimeout(() => (this.shaking = false), 520); }

  submit(): void {
    this.error = '';
    if (!this.identifier || !this.password) { this.error = 'اكتب رقم الموبايل وكلمة السر'; this.shake(); return; }
    this.loading = true;
    this.auth.login(this.identifier, this.password).subscribe({
      next: u => { this.loading = false; this.router.navigateByUrl(HOME_BY_ROLE[u.role]); },
      error: e => { this.loading = false; this.error = e?.message ?? 'حدث خطأ'; this.shake(); },
    });
  }
}