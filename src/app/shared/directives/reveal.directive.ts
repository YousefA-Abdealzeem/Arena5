import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';
import { gsap, ScrollTrigger } from '../../core/gsap';

type Variant = '' | 'up' | 'left' | 'right' | 'scale' | 'fade';

/**
 * ظهور تدريجي مع السكرول.
 *   <div appReveal>...</div>
 *   <div class="row" appReveal revealChildren=":scope > *">...</div>   ← الأولاد يظهروا واحد ورا التاني
 *   <p appReveal="left" [revealDelay]="0.4">...</p>
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input('appReveal') variant: Variant = 'up';
  @Input() revealChildren = '';
  @Input() revealDelay = 0;
  private st?: ScrollTrigger;
  private tween?: gsap.core.Tween;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.zone.runOutsideAngular(() => {
      const host = this.el.nativeElement;
      const targets = this.revealChildren ? Array.from(host.querySelectorAll(this.revealChildren)) : [host];
      if (!targets.length) return;
      gsap.set(targets, this.from());
      this.st = ScrollTrigger.create({
        trigger: host, start: 'top 90%', once: true,
        onEnter: () => {
          this.tween = gsap.to(targets, {
            opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)',
            duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: this.revealDelay, clearProps: 'all',
          });
        },
      });
    });
  }

  private from(): gsap.TweenVars {
    const base = { opacity: 0, filter: 'blur(6px)' };
    switch (this.variant) {
      case 'left': return { ...base, x: -48 };
      case 'right': return { ...base, x: 48 };
      case 'scale': return { ...base, scale: 0.92 };
      case 'fade': return base;
      default: return { ...base, y: 36 };
    }
  }

  ngOnDestroy(): void { this.st?.kill(); this.tween?.kill(); }
}