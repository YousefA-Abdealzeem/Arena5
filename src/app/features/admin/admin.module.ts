import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { AdminOverviewComponent } from './pages/admin-overview/admin-overview.component';
import { AdminApprovalsComponent } from './pages/admin-approvals/admin-approvals.component';
import { AdminFieldsComponent } from './pages/admin-fields/admin-fields.component';
import { AdminLocationsComponent } from './pages/admin-locations/admin-locations.component';
import { AdminUsersComponent } from './pages/admin-users/admin-users.component';
import { AdminBookingsComponent } from './pages/admin-bookings/admin-bookings.component';
import { AdminFinanceComponent } from './pages/admin-finance/admin-finance.component';
import { AdminTournamentsComponent } from './pages/admin-tournaments/admin-tournaments.component';
import { AdminComplaintsComponent } from './pages/admin-complaints/admin-complaints.component';
import { AdminReviewsComponent } from './pages/admin-reviews/admin-reviews.component';
import { AdminPromotionsComponent } from './pages/admin-promotions/admin-promotions.component';
import { AdminAnalyticsComponent } from './pages/admin-analytics/admin-analytics.component';
import { AdminSettingsComponent } from './pages/admin-settings/admin-settings.component';

const routes: Routes = [
  {
    path: '', component: AdminLayoutComponent, children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', component: AdminOverviewComponent },
      { path: 'approvals', component: AdminApprovalsComponent },
      { path: 'fields', component: AdminFieldsComponent },
      { path: 'locations', component: AdminLocationsComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'bookings', component: AdminBookingsComponent },
      { path: 'finance', component: AdminFinanceComponent },
      { path: 'tournaments', component: AdminTournamentsComponent },
      { path: 'complaints', component: AdminComplaintsComponent },
      { path: 'reviews', component: AdminReviewsComponent },
      { path: 'promotions', component: AdminPromotionsComponent },
      { path: 'analytics', component: AdminAnalyticsComponent },
      { path: 'settings', component: AdminSettingsComponent },
    ],
  },
];

@NgModule({
  declarations: [
    AdminLayoutComponent, AdminOverviewComponent, AdminApprovalsComponent, AdminFieldsComponent,
    AdminLocationsComponent, AdminUsersComponent, AdminBookingsComponent, AdminFinanceComponent,
    AdminTournamentsComponent, AdminComplaintsComponent, AdminReviewsComponent,
    AdminPromotionsComponent, AdminAnalyticsComponent, AdminSettingsComponent,
  ],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class AdminModule {}
