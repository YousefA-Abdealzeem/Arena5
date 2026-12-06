import {
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { gsap } from 'gsap';

const ACTIVE_CLASS = 'glass-cursor-on';

const CLICKABLE =
  'a, button, summary, select, label, [role="button"], [role="link"], [role="tab"], ' +
  '[routerLink], [tabindex]:not([tabindex="-1"]), .clickable, ' +
  'input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"]';

const TEXT_FIELDS =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), ' +
  'textarea, [contenteditable=""], [contenteditable="true"]';

/**
 * Transparent glass cursor: a precise dot + a frosted ring that trails it.
 * (Component/selector name kept as "ball-cursor" so nothing else in the project changes.)
 */
@Component({
  selector: 'app-ball-cursor',
  standalone: false,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div #ring class="gc-ring" aria-hidden="true">
      <div #ringScale class="gc-ring__scale">
        <div class="gc-ring__glass"></div>
        <div #pulse class="gc-ring__pulse"></div>
      </div>
    </div>
    <div #dot class="gc-dot" aria-hidden="true">
      <div #dotScale class="gc-dot__core"></div>
    </div>
  `,
  styles: [`
    .gc-ring,
    .gc-dot {
      --gc-color: 182, 242, 58; /* neon green (r, g, b): change to match your brand */
      position: fixed;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 2147483647;
      opacity: 0;
      will-change: transform;
    }

    /* ---- the frosted ring ---- */
    .gc-ring { width: 40px; height: 40px; }
    .gc-ring__scale,
    .gc-ring__glass,
    .gc-ring__pulse {
      position: absolute;
      inset: 0;
      border-radius: 50%;
    }
    .gc-ring__glass {
      border: 1.5px solid rgba(var(--gc-color), .7);
      background:
        radial-gradient(circle at 32% 28%, rgba(255, 255, 255, .16), rgba(255, 255, 255, 0) 55%),
        rgba(var(--gc-color), .05);
      box-shadow:
        0 0 14px rgba(var(--gc-color), .28),
        inset 0 0 12px rgba(var(--gc-color), .12);
      -webkit-backdrop-filter: blur(2px) saturate(1.3);
      backdrop-filter: blur(2px) saturate(1.3);
    }
    .gc-ring__pulse {
      border: 1.5px solid rgba(var(--gc-color), .8);
      opacity: 0;
    }

    /* ---- the precise dot ---- */
    .gc-dot { width: 8px; height: 8px; }
    .gc-dot__core {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: rgb(var(--gc-color));
      box-shadow: 0 0 8px 1px rgba(var(--gc-color), .8);
    }

    /* hide the native cursor only while the custom one is active */
    html.${ACTIVE_CLASS},
    html.${ACTIVE_CLASS} * {
      cursor: none !important;
    }
    html.${ACTIVE_CLASS} input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]),
    html.${ACTIVE_CLASS} textarea,
    html.${ACTIVE_CLASS} [contenteditable=""],
    html.${ACTIVE_CLASS} [contenteditable="true"] {
      cursor: text !important;
    }

    @media (hover: none), (pointer: coarse), (max-width: 767.98px) {
      .gc-ring, .gc-dot { display: none !important; }
    }
  `],
})
export class BallCursorComponent implements OnInit, OnDestroy {
  @ViewChild('ring', { static: true }) private ringRef!: ElementRef<HTMLElement>;
  @ViewChild('ringScale', { static: true }) private ringScaleRef!: ElementRef<HTMLElement>;
  @ViewChild('pulse', { static: true }) private pulseRef!: ElementRef<HTMLElement>;
  @ViewChild('dot', { static: true }) private dotRef!: ElementRef<HTMLElement>;
  @ViewChild('dotScale', { static: true }) private dotScaleRef!: ElementRef<HTMLElement>;

  private readonly zone = inject(NgZone);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  private mm?: gsap.MatchMedia;

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Everything runs outside Angular's zone: no change detection on mouse move.
    this.zone.runOutsideAngular(() => {
      this.mm = gsap.matchMedia();
      this.mm.add(
        {
          desktop: '(hover: hover) and (pointer: fine) and (min-width: 768px)',
          reduce: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const { desktop, reduce } = ctx.conditions as { desktop: boolean; reduce: boolean };
          if (!desktop) return; // touch devices / small screens: nothing happens
          return this.start(reduce);
        },
      );
    });
  }

  ngOnDestroy(): void {
    this.mm?.revert();
  }

  private start(reduce: boolean): () => void {
    const d = this.doc;
    const html = d.documentElement;
    const ring = this.ringRef.nativeElement;
    const ringScale = this.ringScaleRef.nativeElement;
    const pulse = this.pulseRef.nativeElement;
    const dot = this.dotRef.nativeElement;
    const dotScale = this.dotScaleRef.nativeElement;

    // Center both on the pointer.
    gsap.set([ring, dot], { xPercent: -50, yPercent: -50, x: -200, y: -200, opacity: 0 });

    // The dot is glued to the pointer (almost no smoothing = precise).
    // The ring trails it with a soft ease.
    const dotX = gsap.quickTo(dot, 'x', { duration: reduce ? 0 : 0.04, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: reduce ? 0 : 0.04, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: reduce ? 0 : 0.28, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: reduce ? 0 : 0.28, ease: 'power3.out' });

    // Idle: the ring breathes slowly.
    if (!reduce) {
      gsap.to(ringScale, { scale: 1.06, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }

    let seen = false;
    let outside = false;
    let inText = false;
    let hover = false;
    let down = false;

    const updateVisibility = () =>
      gsap.to([ring, dot], {
        opacity: seen && !inText && !outside ? 1 : 0,
        duration: 0.2,
        overwrite: 'auto',
      });

    const updateState = () => {
      const ringTarget = down ? (hover ? 1.35 : 0.72) : hover ? 1.7 : 1;
      const dotTarget = hover ? 0.4 : down ? 1.5 : 1;
      const glass = ring.querySelector('.gc-ring__glass') as HTMLElement;

      if (reduce) {
        gsap.set(ringScale, { scale: ringTarget });
        gsap.set(dotScale, { scale: dotTarget });
      } else {
        gsap.to(ringScale, {
          scale: ringTarget,
          duration: down ? 0.15 : 0.6,
          ease: down ? 'power2.out' : 'elastic.out(1, 0.55)',
          overwrite: 'auto',
        });
        gsap.to(dotScale, { scale: dotTarget, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
      }
      // On hover the glass gets a stronger tint so the target feels "selected".
      gsap.to(glass, {
        backgroundColor: hover ? 'rgba(182, 242, 58, 0.14)' : 'rgba(182, 242, 58, 0.05)',
        duration: reduce ? 0 : 0.3,
        overwrite: 'auto',
      });
    };

    const onMove = (e: MouseEvent) => {
      if (!seen) {
        seen = true;
        gsap.set([ring, dot], { x: e.clientX, y: e.clientY }); // snap on first move
        updateVisibility();
      }
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;

      const nowText = !!t.closest(TEXT_FIELDS);
      if (nowText !== inText) {
        inText = nowText;
        updateVisibility();
      }

      const el = t.closest(CLICKABLE);
      const nowHover = !!el && !el.matches(':disabled, [aria-disabled="true"]');
      if (nowHover !== hover) {
        hover = nowHover;
        updateState();
      }
    };

    const onDown = () => {
      down = true;
      updateState();
      if (!reduce) {
        // soft ripple on click
        gsap.fromTo(
          pulse,
          { scale: 1, opacity: 0.6 },
          { scale: 1.9, opacity: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' },
        );
      }
    };
    const onUp = () => {
      down = false;
      updateState();
    };
    const onLeave = () => {
      outside = true;
      updateVisibility();
    };
    const onEnter = () => {
      outside = false;
      updateVisibility();
    };

    html.classList.add(ACTIVE_CLASS); // pure CSS cursor: ready immediately, no image to wait for

    d.addEventListener('mousemove', onMove, { passive: true });
    d.addEventListener('mouseover', onOver, { passive: true });
    d.addEventListener('mousedown', onDown, { passive: true });
    d.addEventListener('mouseup', onUp, { passive: true });
    html.addEventListener('mouseleave', onLeave);
    html.addEventListener('mouseenter', onEnter);

    // gsap.matchMedia runs this when the query stops matching or on revert().
    return () => {
      d.removeEventListener('mousemove', onMove);
      d.removeEventListener('mouseover', onOver);
      d.removeEventListener('mousedown', onDown);
      d.removeEventListener('mouseup', onUp);
      html.removeEventListener('mouseleave', onLeave);
      html.removeEventListener('mouseenter', onEnter);
      html.classList.remove(ACTIVE_CLASS);
    };
  }
}