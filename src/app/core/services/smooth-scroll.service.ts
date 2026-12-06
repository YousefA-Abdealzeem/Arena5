import { Injectable, NgZone, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import Lenis from 'lenis';
import { gsap } from 'gsap';

@Injectable({ providedIn: 'root' })
export class SmoothScrollService {
  private lenis?: Lenis;
  private navSub?: Subscription;
  private tick = (time: number) => this.lenis?.raf(time * 1000);

  constructor(
    private zone: NgZone,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  init(): void {
    if (!isPlatformBrowser(this.platformId) || this.lenis) return;
    // احترام إعداد تقليل الحركة
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.zone.runOutsideAngular(() => {
      this.lenis = new Lenis({
        duration: 1.1, // أكبر = أنعم وأبطأ
        smoothWheel: true,
      });
      gsap.ticker.add(this.tick); // نفس الـ ticker بتاع GSAP
      gsap.ticker.lagSmoothing(0);
    });

    // لما تغيّر الصفحة ارجع لفوق
    this.navSub = this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.lenis?.scrollTo(0, { immediate: true }));
  }

  scrollTo(target: string | number | HTMLElement, offset = 0): void {
    this.lenis?.scrollTo(target, { offset });
  }

  stop(): void {
    this.lenis?.stop(); // مثلاً لما يفتح مودال
  }

  start(): void {
    this.lenis?.start();
  }

  destroy(): void {
    this.navSub?.unsubscribe();
    gsap.ticker.remove(this.tick);
    this.lenis?.destroy();
    this.lenis = undefined;
  }
}