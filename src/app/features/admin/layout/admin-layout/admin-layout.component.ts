import { Component } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { StoreService } from '../../../../core/services/store.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent {
  open = false;
  constructor(public auth: AuthService, private store: StoreService) {}
  pending(): number { return this.store.db.fields.filter(f => f.status === 'pending').length; }
}
