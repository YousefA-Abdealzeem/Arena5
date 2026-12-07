import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoaderService } from './core/services/loader.service';
import { SmoothScrollService } from './core/services/smooth-scroll.service';
import { FxService } from './core/services/fx.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit, OnDestroy { // ← أضفنا OnInit
  loading = false;
  progress: number | null = null;
  private subs = new Subscription();

  constructor(
    router: Router,
    loader: LoaderService,
    private fx: FxService,
    private smooth: SmoothScrollService, // ← جديد
  ) {
    this.subs.add(loader.loading$.subscribe(v => (this.loading = v)));
    this.subs.add(loader.progress$.subscribe(v => (this.progress = v)));
    this.subs.add(router.events.subscribe(e => {
      if (e instanceof NavigationStart) loader.show();
      else if (e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError) loader.hide();
    }));
  }

  ngOnInit(): void {
    this.smooth.init(); // ← جديد
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    this.smooth.destroy(); // ← جديد
  }
}