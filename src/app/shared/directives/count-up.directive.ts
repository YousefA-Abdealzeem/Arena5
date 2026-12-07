import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy } from '@angular/core';
import { gsap, ScrollTrigger } from '../../core/gsap';

/** عدّاد أرقام بيطلع من 0 لحد القيمة لما يظهر في الشاشة:  <b [appCountUp]="42" suffix="+"></b> */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective implements AfterViewInit, OnChanges, OnDestroy {
  @Input('appCountUp') to = 0;
  @Input() suffix = '';
  @Input() decimals = 0;
  private played = false; private ready = false;
  private st?: ScrollTrigger; private tween?: gsap.core.Tween;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  private write(v: number): void {
    // LRE..PDF بيعزل الرقم والعلامة (+) كوحدة واحدة LTR جوه صفحة عربي
    this.el.nativeElement.textContent = '\u202A' + v.toFixed(this.decimals) + this.suffix + '\u202C';
  }

  ngAfterViewInit(): void {
    this.ready = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.write(this.to); this.played = true; return; }
    this.write(0);
    this.zone.runOutsideAngular(() => {
      this.st = ScrollTrigger.create({
        trigger: this.el.nativeElement, start: 'top 95%', once: true,
        onEnter: () => {
          const o = { v: 0 };
          this.tween = gsap.to(o, { v: this.to, duration: 1.8, ease: 'power2.out', onUpdate: () => this.write(o.v), onComplete: () => { this.played = true; this.write(this.to); } });
        },
      });
    });
  }

  ngOnChanges(): void { if (this.ready && this.played) this.write(this.to); }
  ngOnDestroy(): void { this.st?.kill(); this.tween?.kill(); }
}