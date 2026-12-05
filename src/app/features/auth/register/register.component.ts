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
  constructor(private auth: AuthService, private router: Router, public store: StoreService) {}

  cities(): string[] { return this.store.db.governorates.find(g => g.name === this.governorate)?.cities ?? []; }

  submit(): void {
    this.error = '';
    if (!this.name || !this.phone || !this.password || !this.governorate || !this.city) { this.error = 'من فضلك املأ كل البيانات'; return; }
    if (this.role === 'owner' && !this.fieldName) { this.error = 'اكتب اسم الملعب'; return; }
    this.auth.register({
      name: this.name, phone: this.phone, password: this.password, role: this.role,
      governorate: this.governorate, city: this.city, fieldName: this.fieldName,
    }).subscribe({
      next: u => this.router.navigateByUrl(HOME_BY_ROLE[u.role]),
      error: e => (this.error = e?.message ?? 'حدث خطأ'),
    });
  }
}
