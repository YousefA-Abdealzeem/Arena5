import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },

  // ======= صفحات الدخول والتسجيل =======
  { path: 'auth', loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule) },

  // ======= اللاعب / المستخدم (مفتوحة للزوار، والحجز يطلب تسجيل دخول) =======
  { path: 'home', loadChildren: () => import('./features/user/user.module').then(m => m.UserModule) },

  // ======= صاحب الملعب =======
  {
    path: 'owner', canActivate: [AuthGuard], data: { role: 'owner' },
    loadChildren: () => import('./features/owner/owner.module').then(m => m.OwnerModule),
  },

  // ======= Super Admin =======
  {
    path: 'admin', canActivate: [AuthGuard], data: { role: 'admin' },
    loadChildren: () => import('./features/admin/admin.module').then(m => m.AdminModule),
  },

  { path: '**', redirectTo: 'home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', scrollOffset: [0, 96] })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
