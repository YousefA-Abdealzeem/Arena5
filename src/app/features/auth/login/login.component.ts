import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, HOME_BY_ROLE } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  identifier = ''; password = ''; error = ''; loading = false;
  constructor(private auth: AuthService, private router: Router) {}

  fill(phone: string): void { this.identifier = phone; this.password = '123456'; }

  submit(): void {
    this.error = ''; this.loading = true;
    this.auth.login(this.identifier, this.password).subscribe({
      next: u => { this.loading = false; this.router.navigateByUrl(HOME_BY_ROLE[u.role]); },
      error: e => { this.loading = false; this.error = e?.message ?? 'حدث خطأ'; },
    });
  }
}
