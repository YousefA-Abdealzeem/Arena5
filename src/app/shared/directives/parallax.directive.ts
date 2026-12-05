import { Directive, ElementRef, NgZone, OnDestroy, OnInit } from '@angular/core';

/** بيحسب موضع الماوس (-1..1) ويحطه كـ CSS variables: --mx و --my على العنصر */
@Directive({ selector: '[appParallax]' })
export class ParallaxDirective implements OnInit, OnDestroy {
  private raf = 0;
  private x = 0; private y = 0;
  private onMove = (e: PointerEvent) => {
    this.x = (e.clientX / window.innerWidth - 0.5) * 2;
    this.y = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!this.raf) this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      const s = this.el.nativeElement.style;
      s.setProperty('--mx', this.x.toFixed(3));
      s.setProperty('--my', this.y.toFixed(3));
    });
  };
  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}
  ngOnInit(): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return;
    this.zone.runOutsideAngular(() => window.addEventListener('pointermove', this.onMove, { passive: true }));
  }
  ngOnDestroy(): void { window.removeEventListener('pointermove', this.onMove); if (this.raf) cancelAnimationFrame(this.raf); }
  
}
