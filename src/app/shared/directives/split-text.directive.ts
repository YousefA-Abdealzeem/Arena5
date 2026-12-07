import { Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy } from '@angular/core';
import { gsap } from '../../core/gsap';

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/**
 * ظهور العنوان كلمة كلمة (زي SplitText / BlurText في React Bits).
 * بيقسم على مستوى الكلمة بس، لأن الحروف العربي متصلة وتقطيعها بيبوّظ الشكل.
 *   <h1 [appSplitText]="i18n.t('heroHeadline')"></h1>
 */
@Directive({ selector: '[appSplitText]' })
export class SplitTextDirective implements OnChanges, OnDestroy {
  @Input('appSplitText') text = '';
  @Input() splitDelay = 0.15;
  @Input() splitStagger = 0.08;
  private tween?: gsap.core.Tween;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnChanges(): void {
    const host = this.el.nativeElement;
    this.tween?.kill();
    host.setAttribute('aria-label', this.text);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { host.textContent = this.text; return; }
    host.innerHTML = this.text.trim().split(/\s+/)
      .map(w => `<span class="sw" aria-hidden="true"><span class="sw-i">${esc(w)}</span></span>`).join(' ');
    this.zone.runOutsideAngular(() => {
      this.tween = gsap.fromTo(host.querySelectorAll('.sw-i'),
        { yPercent: 120, opacity: 0, rotate: 5, filter: 'blur(8px)' },
        { yPercent: 0, opacity: 1, rotate: 0, filter: 'blur(0px)', duration: 1.05, ease: 'power4.out', stagger: this.splitStagger, delay: this.splitDelay });
    });
  }
  ngOnDestroy(): void { this.tween?.kill(); }
}