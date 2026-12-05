import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService, HOME_BY_ROLE } from '../services/auth.service';
import { UserRole } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.auth.isAuthenticated) return this.router.createUrlTree(['/auth/login']);
    const need = route.data['role'] as UserRole | undefined;
    const role = this.auth.userRole as UserRole;
    if (need && need !== role) return this.router.parseUrl(HOME_BY_ROLE[role]);
    return true;
  }
}
