import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/guards/auth.guard';
import { UserLayoutComponent } from './layout/user-layout/user-layout.component';
import { HomeComponent } from './pages/home/home.component';
import { FieldsComponent } from './pages/fields/fields.component';
import { FieldDetailsComponent } from './pages/field-details/field-details.component';
import { BookingComponent } from './pages/booking/booking.component';
import { MyBookingsComponent } from './pages/my-bookings/my-bookings.component';
import { MatchesComponent } from './pages/matches/matches.component';
import { MatchNewComponent } from './pages/match-new/match-new.component';
import { MatchDetailsComponent } from './pages/match-details/match-details.component';
import { TournamentsComponent } from './pages/tournaments/tournaments.component';
import { TournamentDetailsComponent } from './pages/tournament-details/tournament-details.component';
import { MyTeamComponent } from './pages/my-team/my-team.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AboutComponent } from './pages/about/about.component';
import { ContactComponent } from './pages/contact/contact.component';

const routes: Routes = [
  {
    path: '', component: UserLayoutComponent, children: [
      { path: '', component: HomeComponent },
      { path: 'fields', component: FieldsComponent },
      { path: 'fields/:id', component: FieldDetailsComponent },
      { path: 'booking/:fieldId', component: BookingComponent, canActivate: [AuthGuard] },
      { path: 'my-bookings', component: MyBookingsComponent, canActivate: [AuthGuard] },
      { path: 'matches', component: MatchesComponent },
      { path: 'matches/new', component: MatchNewComponent, canActivate: [AuthGuard] },
      { path: 'matches/:id', component: MatchDetailsComponent },
      { path: 'tournaments', component: TournamentsComponent },
      { path: 'tournaments/:id', component: TournamentDetailsComponent },
      { path: 'my-team', component: MyTeamComponent, canActivate: [AuthGuard] },
      { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
      { path: 'about', component: AboutComponent },
      { path: 'contact', component: ContactComponent },
    ],
  },
];

@NgModule({
  declarations: [
    UserLayoutComponent, HomeComponent, FieldsComponent, FieldDetailsComponent, BookingComponent,
    MyBookingsComponent, MatchesComponent, MatchNewComponent, MatchDetailsComponent,
    TournamentsComponent, TournamentDetailsComponent, MyTeamComponent, ProfileComponent,
    AboutComponent, ContactComponent,
  ],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class UserModule {}
