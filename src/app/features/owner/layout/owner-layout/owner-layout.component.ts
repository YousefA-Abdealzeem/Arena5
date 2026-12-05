import { Component } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { OwnerContext } from '../../owner-context.service';

@Component({
  selector: 'app-owner-layout',
  templateUrl: './owner-layout.component.html',
  styleUrls: ['./owner-layout.component.css'],
})
export class OwnerLayoutComponent {
  open = false;
  constructor(public auth: AuthService, public ctx: OwnerContext) {}
}
