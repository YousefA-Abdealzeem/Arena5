import { Injectable, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../gsap';

/** عناصر بتاخد توهج بيتبع الماوس (Spotlight) */
const SPOT_SELECTOR = '.card-g,.field-card,.gov-card,.step-card,.quote,.match-card,.t-card,.stat-card,.pay-opt';

/**
 * المحرّك العام للحركة:
 *  - Lenis: سكرول ناعم (مفعّل في صفحات الموقع، ومقفول في لوحات المالك والأدمن)
 *  - GSAP ScrollTrigger: متربط بـ Lenis
 *  - شريط تقدّم السكرول + توهج الكروت مع الماوس
 *  - التعامل مع الروابط الداخلية (#how-it-works) ورجوع الصفحة لفوق عند التنقل
 */
@Injectable({ providedIn: 'root' })
export class FxService {
  private lenis: Lenis | null = null;
  private tick = (t: number) => this.lenis?.raf(t * 1000);
  private reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private zone: NgZone, private router: Router) {
    this.zone.runOutsideAngular(() => {
      this.initSpotlight();
      this.initProgress();
      this.syncLenis(this.router.url);
    });
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(e => {
      this.zone.runOutsideAngular(() => {
        this.syncLenis(e.urlAfterRedirects);
        setTimeout(() => {
          const frag = e.urlAfterRedirects.split('#')[1];
          frag ? this.scrollToId(frag) : this.scrollTop();
          ScrollTrigger.refresh();
        }, 60);
      });
    });
  }

  /** Lenis شغّال بس برّه لوحات التحكم (الجداول والفورم محتاجة سكرول عادي) */
  private syncLenis(url: string): void {
    const panel = /^\/(owner|admin)/.test(url);
    if (panel || this.reduced) { this.destroyLenis(); return; }
    if (this.lenis) return;
    this.lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      allowNestedScroll: true,     // القوائم والمودال اللي ليها سكرول جواها تشتغل عادي
    });
    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(this.tick);
    gsap.ticker.lagSmoothing(0);
  }
  private destroyLenis(): void {
    if (!this.lenis) return;
    gsap.ticker.remove(this.tick);
    this.lenis.destroy();
    this.lenis = null;
  }

  scrollTop(): void { this.lenis ? this.lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0); }
  scrollToId(id: string): void {
    const el = document.getElementById(id);
    if (!el) return;
    this.lenis ? this.lenis.scrollTo(el, { offset: -96, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' });
  }

  /** شريط أخضر رفيع فوق بيتملي مع السكرول */
  private initProgress(): void {
    if (this.reduced) return;
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }

  /** مستمع واحد على الصفحة كلها (event delegation) بدل مستمع لكل كارت */
  private initSpotlight(): void {
    if (matchMedia('(pointer: coarse)').matches) return;
    document.addEventListener('pointermove', (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(SPOT_SELECTOR) as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', e.clientX - r.left + 'px');
      el.style.setProperty('--sy', e.clientY - r.top + 'px');
    }, { passive: true });
  }
}