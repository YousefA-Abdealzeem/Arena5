import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ArDatePipe, EgpPipe, HourPipe } from './pipes';
import { FieldCardComponent } from './components/field-card/field-card.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { ToastsComponent } from './components/toasts/toasts.component';
import { BallLoaderComponent } from './components/ball-loader/ball-loader.component';
import { ParallaxDirective } from './directives/parallax.directive';
import { RevealDirective } from './directives/reveal.directive';
import { CountUpDirective } from './directives/count-up.directive';
import { SplitTextDirective } from './directives/split-text.directive';
import { MagnetDirective } from './directives/magnet.directive';

const DECLS = [
  HourPipe, EgpPipe, ArDatePipe, StatusBadgeComponent, StatCardComponent,
  PageHeaderComponent, FieldCardComponent, ToastsComponent, BallLoaderComponent, ParallaxDirective,
  RevealDirective, CountUpDirective, SplitTextDirective, MagnetDirective
];

@NgModule({
  declarations: DECLS,
  imports: [CommonModule, FormsModule, RouterModule],
  exports: [CommonModule, FormsModule, RouterModule, ...DECLS],
  
})

export class SharedModule {}
