import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { OwnerLayoutComponent } from './layout/owner-layout/owner-layout.component';
import { PhoneBookingComponent } from './layout/phone-booking/phone-booking.component';
import { OwnerDashboardComponent } from './pages/owner-dashboard/owner-dashboard.component';
import { OwnerCalendarComponent } from './pages/owner-calendar/owner-calendar.component';
import { OwnerBookingsComponent } from './pages/owner-bookings/owner-bookings.component';
import { OwnerFieldsComponent } from './pages/owner-fields/owner-fields.component';
import { OwnerProfileComponent } from './pages/owner-profile/owner-profile.component';
import { OwnerOffersComponent } from './pages/owner-offers/owner-offers.component';
import { OwnerEarningsComponent } from './pages/owner-earnings/owner-earnings.component';
import { OwnerReviewsComponent } from './pages/owner-reviews/owner-reviews.component';
import { OwnerStaffComponent } from './pages/owner-staff/owner-staff.component';
import { OwnerVerificationComponent } from './pages/owner-verification/owner-verification.component';
import { OwnerTournamentsComponent } from './pages/owner-tournaments/owner-tournaments.component';
import { OwnerSettingsComponent } from './pages/owner-settings/owner-settings.component';

const routes: Routes = [
  {
    path: '', component: OwnerLayoutComponent, children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: OwnerDashboardComponent },
      { path: 'calendar', component: OwnerCalendarComponent },
      { path: 'bookings', component: OwnerBookingsComponent },
      { path: 'fields', component: OwnerFieldsComponent },
      { path: 'profile', component: OwnerProfileComponent },
      { path: 'offers', component: OwnerOffersComponent },
      { path: 'earnings', component: OwnerEarningsComponent },
      { path: 'reviews', component: OwnerReviewsComponent },
      { path: 'staff', component: OwnerStaffComponent },
      { path: 'verification', component: OwnerVerificationComponent },
      { path: 'tournaments', component: OwnerTournamentsComponent },
      { path: 'settings', component: OwnerSettingsComponent },
    ],
  },
];

@NgModule({
  declarations: [
    OwnerLayoutComponent, PhoneBookingComponent, OwnerDashboardComponent, OwnerCalendarComponent,
    OwnerBookingsComponent, OwnerFieldsComponent, OwnerProfileComponent, OwnerOffersComponent,
    OwnerEarningsComponent, OwnerReviewsComponent, OwnerStaffComponent, OwnerVerificationComponent,
    OwnerTournamentsComponent, OwnerSettingsComponent,
  ],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class OwnerModule {}
