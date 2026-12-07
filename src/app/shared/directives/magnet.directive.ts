import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';
import { gsap } from '../../core/gsap';

/** الزرار بيتشدّ ناحية الماوس (زي Magnet في React Bits):  <a class="btn-g" appMagnet>..</a> */
@Directive({ selector: '[appMagnet]' })
export class MagnetDirective implements AfterViewInit, OnDestroy {
  @Input('appMagnet') strength: number | '' = 0.35;
  private off: (() => void) | null = null;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = this.el.nativeElement;
    const k = this.strength === '' ? 0.35 : this.strength;
    this.zone.runOutsideAngular(() => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * k);
        yTo((e.clientY - (r.top + r.height / 2)) * k);
      };
      const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      this.off = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
    });
  }
  ngOnDestroy(): void { this.off?.(); }
}