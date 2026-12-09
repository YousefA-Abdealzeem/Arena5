import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import gsap from 'gsap';
import Lenis from 'lenis';
import { createHeroHead, HeroHead } from './hero-head';
import { StoreService } from '../../../../core/services/store.service';
import { I18nService } from '../../../../core/services/i18n.service';
import { Tournament } from '../../../../core/models/models';

const GOV_ICONS: Record<string, string> = {
  'أسيوط': 'location_city', 'المنيا': 'apartment', 'سوهاج': 'domain', 'قنا': 'wb_sunny',
  'الأقصر': 'temple_hindu', 'أسوان': 'explore', 'بني سويف': 'holiday_village',
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('wrap',  { static: true }) wrapRef!: ElementRef<HTMLElement>;
  @ViewChild('slot',  { static: true }) slotRef!: ElementRef<HTMLElement>;
  @ViewChild('ball',  { static: true }) ballRef!: ElementRef<HTMLElement>;
  @ViewChild('tilt',  { static: true }) tiltRef!: ElementRef<HTMLElement>;
  @ViewChild('spin',  { static: true }) spinRef!: ElementRef<HTMLElement>;
  @ViewChild('brandSlot', { static: true }) brandSlotRef!: ElementRef<HTMLElement>;
  @ViewChild('brand',     { static: true }) brandRef!: ElementRef<HTMLElement>;
  @ViewChild('dome',      { static: true }) domeRef!: ElementRef<HTMLElement>;   // القبّة (نص الدايرة) اللي نازلة من الناف بار

  // ----- بطل الهيرو: راس الولد بتتحرك ناحية الماوس -----
  @ViewChild('hsFrame', { static: true }) hsFrameRef!: ElementRef<HTMLElement>;
  @ViewChild('hsHead',  { static: true }) hsHeadRef!:  ElementRef<HTMLCanvasElement>;

  // ----- How it works (كروت متراصة مع السكرول) -----
  @ViewChild('how',   { static: true }) howRef!: ElementRef<HTMLElement>;
  @ViewChild('stage', { static: true }) stageRef!: ElementRef<HTMLElement>;
  @ViewChildren('card') cardRefs!: QueryList<ElementRef<HTMLElement>>;

  // ----- Brand zoom (اسم الموقع يكبر لحد ما الحرف يملا الشاشة) -----
  @ViewChild('bz',     { static: true }) bzRef!: ElementRef<HTMLElement>;
  @ViewChild('bzPin',  { static: true }) bzPinRef!: ElementRef<HTMLElement>;
  @ViewChild('bzText', { static: true }) bzTextRef!: ElementRef<HTMLElement>;
  @ViewChildren('bzCh') bzChRefs!: QueryList<ElementRef<HTMLElement>>;

  private readonly ZOOM_INDEX = 3;     // 0=A 1=r 2=e 3=n 4=a 5=5  (الحرف اللي هيتعمله زوم)
  private readonly ZOOM_FX = 0.17;     // مكان عمود الحرف الرأسي جوه الحرف (0 = أقصى الشمال ... 1 = أقصى اليمين)
  private readonly STEM_RATIO = 0.18;  // سمك العمود ÷ عرض الحرف (تقدير)
  private bz = { lx: 0, ly: 0, s0: 0.3, sEnd: 40 };

  steps = [
    { icon: 'search',       title: 'step1Title', desc: 'step1Desc' },
    { icon: 'groups',       title: 'step2Title', desc: 'step2Desc' },
    { icon: 'payments',     title: 'step3Title', desc: 'step3Desc' },
    { icon: 'emoji_events', title: 'step4Title', desc: 'step4Desc' },
  ];

  gov = ''; city = ''; date = new Date().toISOString().slice(0, 10);
  brandChars = Array.from('Arena5');   // حروف اسم الموقع (كل حرف ليه حركة هوفر)

  // ----- حالة الكورة -----
  private raf = 0;
  private flying = false;          // تأثير السكرول
  private reduce = false;
  private mq?: MediaQueryList;
  private lastX = 0;
  private s = { angle: 0, v: 12, tx: 0, ty: 0, tgx: 0, tgy: 0, hover: 0, on: false,
                hx: 34, hy: 28, thx: 34, thy: 28, last: 0 };

  // ----- حالة اسم الموقع (هيرو → ناف بار) + لمس الحروف -----
  private brandRaf = 0;
  private brandActive = false;
  private navBrand?: HTMLElement | null;
  private chOn: HTMLElement | null = null;
  private chTimer: any = 0;

  // ----- راس الولد + السكرول الناعم -----
  private head?: HeroHead;
  private intro?: gsap.core.Timeline;
  private introTimer?: gsap.core.Tween;
  private lenis?: Lenis;
  private lenisRaf = (time: number) => this.lenis?.raf(time * 1000);

  constructor(public store: StoreService, private router: Router, public i18n: I18nService, private zone: NgZone) {}

  // ================= التهيئة =================
  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.mq = window.matchMedia('(max-width: 991px)');
    this.mq.addEventListener('change', this.syncMode);
    this.syncMode();

    this.zone.runOutsideAngular(() => {
      // الكورة
      const el = this.ballRef.nativeElement;
      el.addEventListener('pointerenter', this.onEnter);
      el.addEventListener('pointermove', this.onMove);
      el.addEventListener('pointerleave', this.onLeave);
      el.addEventListener('pointercancel', this.onLeave);
      el.addEventListener('pointerdown', this.onDown);
      el.addEventListener('pointerup', this.onUp);
      this.raf = requestAnimationFrame(this.tick);

      // اسم الموقع + لمس الحروف (مرة واحدة هنا، مش جوه الـ frame)
      const bs = this.brandSlotRef.nativeElement;
      bs.addEventListener('pointerdown', this.onBrandDown);
      bs.addEventListener('pointermove', this.onBrandMove);
      this.brandRaf = requestAnimationFrame(this.brandTick);

      // راس الولد 3D بتتبع الماوس (GSAP)
      this.buildIntro();
      this.head = createHeroHead(this.hsHeadRef.nativeElement, () => this.intro?.play());

      // Lenis smooth scroll (متزامن مع GSAP ticker)
      if (!this.reduce) {
        this.lenis = new Lenis({ lerp: 0.1 });
        gsap.ticker.add(this.lenisRaf);
        gsap.ticker.lagSmoothing(0);
      }

      // كروت How it works
      this.layoutHow();
      window.addEventListener('scroll', this.layoutHow, { passive: true });
      window.addEventListener('resize', this.layoutHow);

      // Brand zoom
      this.measureBz();
      (document as any).fonts?.ready.then(this.measureBz);   // أعد القياس بعد تحميل الخط
      window.addEventListener('scroll', this.updateBz, { passive: true });
      window.addEventListener('resize', this.measureBz);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.brandRaf);
    this.introTimer?.kill();
    this.intro?.kill();
    this.head?.destroy();
    gsap.ticker.remove(this.lenisRaf);
    this.lenis?.destroy();
    clearTimeout(this.chTimer);
    this.resetNavBrand();
    this.mq?.removeEventListener('change', this.syncMode);

    const el = this.ballRef?.nativeElement;
    el?.removeEventListener('pointerenter', this.onEnter);
    el?.removeEventListener('pointermove', this.onMove);
    el?.removeEventListener('pointerleave', this.onLeave);
    el?.removeEventListener('pointercancel', this.onLeave);
    el?.removeEventListener('pointerdown', this.onDown);
    el?.removeEventListener('pointerup', this.onUp);

    const bs = this.brandSlotRef?.nativeElement;
    bs?.removeEventListener('pointerdown', this.onBrandDown);
    bs?.removeEventListener('pointermove', this.onBrandMove);

    window.removeEventListener('scroll', this.layoutHow);
    window.removeEventListener('resize', this.layoutHow);
    window.removeEventListener('scroll', this.updateBz);
    window.removeEventListener('resize', this.measureBz);
  }

  private syncMode = () => { this.flying = !this.reduce; };   // شغّال على كل الشاشات

  // ================= الكورة =================
  private onEnter = (e: PointerEvent) => { this.s.on = true; this.lastX = e.clientX; };
  private onLeave = () => { const s = this.s; s.on = false; s.tgx = 0; s.tgy = 0; s.thx = 34; s.thy = 28; };
  private onUp = (e: PointerEvent) => { if (e.pointerType === 'touch') this.onLeave(); };
  private onDown = (e: PointerEvent) => {
    const s = this.s; s.on = true; this.lastX = e.clientX;
    s.v = clamp(s.v + (Math.random() < .5 ? -1 : 1) * 520, -1100, 1100);   // لكزة دوران عند اللمس/الضغط
  };
  private onMove = (e: PointerEvent) => {
    const s = this.s;
    const r = this.ballRef.nativeElement.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    s.tgy = nx * 18; s.tgx = -ny * 18;                     // ميلان 3D ناحية الماوس
    s.thx = (nx * .5 + .5) * 100; s.thy = (ny * .5 + .5) * 100;   // اللمعة بتتبع الماوس
    const dx = e.clientX - this.lastX; this.lastX = e.clientX;
    s.v = clamp(s.v + dx * 1.3, -1100, 1100);              // اتجاه وسرعة اللفة حسب حركة الماوس
    s.on = true;
  };

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const s = this.s;
    const dt = Math.min(0.05, (now - (s.last || now)) / 1000); s.last = now;

    const slot = this.slotRef.nativeElement;
    const rect = slot.getBoundingClientRect();
    if (rect.width === 0) return;   // الكورة مخفية (تليفون / لاب فيه الولد): مفيش حاجة تتحسب
    if (!this.flying && (rect.bottom < -60 || rect.top > window.innerHeight + 60)) return;   // برا الشاشة: وفّر أداء

    // دوران بقصور ذاتي: يسرّع مع الهوفر ويهدّى لوحده بعد ما تسيبها
    const idle = this.reduce ? 0 : 12;
    const cruise = s.on ? (s.v < 0 ? -140 : 140) : idle;
    s.v += (cruise - s.v) * (1 - Math.exp(-dt * (s.on ? 1.4 : 0.9)));
    s.angle += s.v * dt;

    const k = 1 - Math.exp(-dt * 8);
    s.tx += (s.tgx - s.tx) * k; s.ty += (s.tgy - s.ty) * k;
    s.hx += (s.thx - s.hx) * k; s.hy += (s.thy - s.hy) * k;
    s.hover += ((s.on ? 1 : 0) - s.hover) * k;

    const bob = this.reduce ? 0 : Math.sin(now / 900) * 8;
    let dx = 0, dy = bob, sc = 1, q = 0, op = 1;

    if (this.flying) {
      const vw = window.innerWidth, vh = window.innerHeight, W = rect.width;
      const p = clamp(window.scrollY / (vh * 0.85));              // تقدّم السكرول 0 → 1
      const t = clamp(p / 0.6);
      q = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // easeInOutCubic
      const S = (Math.max(vw, vh) * 1.35) / W;                     // تغطي الشاشة كلها
      dx = (vw / 2 - (rect.left + W / 2)) * q;
      dy = (vh / 2 - (rect.top + W / 2)) * q + bob * (1 - q);
      sc = 1 + (S - 1) * q;
      op = p < 0.6 ? 1 : clamp(1 - (p - 0.6) / 0.3);               // تختفي بعد ما تملا الشاشة
    }

    const ball = this.ballRef.nativeElement;
    ball.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${sc})`;
    ball.style.opacity = String(op);
    ball.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    ball.style.pointerEvents = q > 0.02 ? 'none' : 'auto';

    this.spinRef.nativeElement.style.transform = `rotate(${s.angle + q * 240}deg)`;
    const tilt = this.tiltRef.nativeElement;
    tilt.style.transform = `rotateX(${s.tx}deg) rotateY(${s.ty}deg) scale(${1 + s.hover * 0.07})`;
    tilt.style.setProperty('--hx', s.hx + '%');
    tilt.style.setProperty('--hy', s.hy + '%');
    this.wrapRef.nativeElement.style.setProperty('--fly', q.toFixed(3));
  };

  // ================= أنيميشن الدخول 3D =================
  private buildIntro(): void {
    if (this.reduce) return;
    const frame = this.hsFrameRef.nativeElement;
    const back = frame.querySelector('.hs-back');
    const char = frame.querySelector('.hs-char');
    const copy = frame.closest('.hero')!.querySelector('.hero-copy');

    const phone = window.innerWidth <= 991;
    const name = frame.closest('.hero')!.querySelector('.brand-text');

    this.intro = gsap.timeline({ paused: true })
      // الاسم: بينزل من فوق (تليفون)
      .fromTo(name, { opacity: 0, y: -90, rotationX: 90, transformPerspective: 800 },
        { opacity: 1, y: 0, rotationX: 0, duration: 1, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }, 0)
      // الملعب: زووم للورا
      .fromTo(back, { scale: 1.25, opacity: 0 }, { scale: 1.05, opacity: 1, duration: 1.6, ease: 'power3.out' }, 0)
      // الولد: داخل من العمق وهو بيلف
      .fromTo(char,
        { opacity: 0, z: -900, y: 140, rotationY: -80, rotationX: 12, transformPerspective: 1400 },
        { opacity: 1, z: 0, y: 0, rotationY: 0, rotationX: 0, duration: 1.7, ease: 'back.out(1.2)' }, 0.25)
      // الكلام: بيتفتح زي الباب
      .fromTo(copy,
        { opacity: 0, x: phone ? 0 : 90, y: phone ? 70 : 0, rotationY: phone ? 0 : 40, rotationX: phone ? -35 : 0, transformPerspective: 1000 },
        { opacity: 1, x: 0, y: 0, rotationY: 0, rotationX: 0, duration: 1.2, ease: 'power3.out', clearProps: 'transform,opacity' }, phone ? 1.1 : 0.5)
      // بصّة سريعة أول ما يوصل
      .call(() => this.head?.glance(0.9, -0.2), [], 1.4);

    this.introTimer = gsap.delayedCall(3, () => this.intro?.play());   // احتياطي لو صورة اتأخرت
  }

  // ================= حروف الاسم باللمس =================
  private chAt(x: number, y: number): HTMLElement | null {
    const t = document.elementFromPoint(x, y) as HTMLElement | null;
    return t?.closest?.('.hero-brand .ch') as HTMLElement | null;
  }

  private pop(el: HTMLElement | null): void {
    if (!el || el === this.chOn) return;

    this.chOn?.classList.remove('on');
    this.chOn = el;

    el.classList.remove('on');
    void el.offsetWidth;            // يعيد تشغيل الأنيميشن
    el.classList.add('on');

    navigator.vibrate?.(6);

    clearTimeout(this.chTimer);
    this.chTimer = setTimeout(() => {
      el.classList.remove('on');
      if (this.chOn === el) this.chOn = null;
    }, 950);
  }

  private onBrandDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') this.pop(this.chAt(e.clientX, e.clientY));
  };

  private onBrandMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') this.pop(this.chAt(e.clientX, e.clientY));
  };

  // ================= اسم الموقع: من الهيرو للناف بار + القبّة =================
  private resetNavBrand(): void {
    const nb = this.navBrand ?? document.querySelector<HTMLElement>('.u-nav .brand');
    if (nb) { nb.style.removeProperty('opacity'); nb.style.removeProperty('pointer-events'); }
  }

  private brandTick = () => {
    this.brandRaf = requestAnimationFrame(this.brandTick);
    if (!this.navBrand || !this.navBrand.isConnected) this.navBrand = document.querySelector<HTMLElement>('.u-nav .brand');
    const nb = this.navBrand;
    if (!nb) return;
    const brand = this.brandRef.nativeElement;
    const dome = this.domeRef.nativeElement;

    if (this.reduce) {
      if (this.brandActive) {
        this.brandActive = false; this.resetNavBrand();
        brand.style.transform = ''; brand.style.opacity = '';
        dome.style.removeProperty('--dome');
      }
      return;
    }
    this.brandActive = true;

    // الهدف: كلمة الاسم نفسها في الناف بار (من غير الأيقونة)
    const target = nb.querySelector<HTMLElement>('.brand-text b') ?? nb;
    const nr = target.getBoundingClientRect();
    if (!nr.width) return;
    const slot = this.brandSlotRef.nativeElement.getBoundingClientRect();

    const scx = slot.left + slot.width / 2, scy = slot.top + slot.height / 2;
    const ncx = nr.left + nr.width / 2,     ncy = nr.top + nr.height / 2;

    const y = window.scrollY;
    const total = (scy + y) - ncy;                       // المسافة اللي الاسم هيقطعها لحد الناف بار
    const p = total > 1 ? clamp(y / total) : 1;          // تقدّم السكرول 0 → 1
    const e = p * p * (3 - 2 * p);                       // smoothstep
    const sEnd = nr.width / (brand.offsetWidth || 1);    // نسبة التصغير لحجم الاسم في الناف بار

    const bo = 1 - clamp((p - 0.45) / 0.5);              // شفافية الاسم الكبير (يخف تدريجي)
    brand.style.transform = `translate3d(${(ncx - scx) * e}px,0,0) scale(${1 + (sEnd - 1) * e})`;
    brand.style.opacity = String(bo);
    this.brandSlotRef.nativeElement.classList.toggle('gone', bo < 0.25);   // الحروف توقف تستجيب لما الاسم يبهت

    // القبّة: بتطلع مع السكرول (طبيعي) وكمان بتبهت وترجع لمكانها لما ترجع فوق
    dome.style.setProperty('--dome', clamp(p / 0.7).toFixed(3));

    const f = clamp((p - 0.75) / 0.25);                  // اسم الناف بار يظهر في آخر المشوار
    nb.style.opacity = String(f);
    nb.style.pointerEvents = f > 0.5 ? '' : 'none';
  };

  // ================= How it works: كروت متراصة مع السكرول =================
  private layoutHow = () => {
    const sec = this.howRef?.nativeElement, stage = this.stageRef?.nativeElement;
    if (!sec || !stage || !this.cardRefs) return;
    const cards = this.cardRefs.toArray().map(c => c.nativeElement);
    const n = cards.length; if (n < 2) return;

    const vh = window.innerHeight;
    const rect = sec.getBoundingClientRect();
    const p = this.reduce ? 1 : clamp(-rect.top / Math.max(1, rect.height - vh));

    const W = stage.clientWidth, H = stage.clientHeight;
    const mobile = W < 640;
    const cw = mobile ? W * 0.84 : Math.min(W * 0.36, 460);
    const ch = mobile ? H * 0.54 : H * 0.68;
    const dx = (W - cw) / (n - 1), dy = (H - ch) / (n - 1);

    cards.forEach((el, i) => {
      // كل الكروت بتدخل بالسكرول، بما فيهم الأول: كل كارت ليه 1/n من المسافة
      const t = clamp(p * n - i);
      const e = 1 - Math.pow(1 - t, 3);                       // easeOutCubic
      const x = (W + 40) + (i * dx - (W + 40)) * e;
      const y = (H + 40) + (i * dy - (H + 40)) * e;
      el.style.width = cw + 'px';
      el.style.height = ch + 'px';
      el.style.zIndex = String(i + 1);
      el.style.opacity = String(Math.min(1, t * 4));
      el.style.transform = `translate3d(${x}px,${y}px,0) rotate(${(1 - e) * 5}deg)`;
    });
  };

  // ================= Brand zoom: الاسم يكبر لحد ما عمود الحرف يملا الشاشة =================
  private measureBz = () => {
    const t = this.bzTextRef?.nativeElement, chs = this.bzChRefs?.toArray();
    if (!t || !chs?.length) return;
    const ch = chs[Math.min(this.ZOOM_INDEX, chs.length - 1)].nativeElement;
    const vw = window.innerWidth;

    // نقطة الزوم = نص عمود الحرف (جوه الجزء المصمت من الحرف)
    this.bz.lx = ch.offsetLeft + ch.offsetWidth * this.ZOOM_FX;
    this.bz.ly = ch.offsetTop + ch.offsetHeight * 0.5;
    t.style.transformOrigin = `${this.bz.lx}px ${this.bz.ly}px`;

    // مقاس البداية: الاسم صغير في النص
    this.bz.s0 = (vw * (vw < 768 ? 0.6 : 0.32)) / Math.max(1, t.offsetWidth);
    // مقاس النهاية: سمك العمود لوحده يغطي عرض الشاشة (والطول بيتغطى لوحده)
    this.bz.sEnd = (vw * 1.2) / Math.max(1, ch.offsetWidth * this.STEM_RATIO);
    this.updateBz();
  };

  private updateBz = () => {
    const sec = this.bzRef?.nativeElement, t = this.bzTextRef?.nativeElement, pin = this.bzPinRef?.nativeElement;
    if (!sec || !t || !pin) return;
    const vh = window.innerHeight;
    const r = sec.getBoundingClientRect();
    const p = this.reduce ? 0 : clamp(-r.top / Math.max(1, r.height - vh));
    const { lx, ly, s0, sEnd } = this.bz;

    const z = clamp(p / 0.8);                                   // الزوم بيخلص عند 80% من السكرول
    const s = s0 * Math.pow(sEnd / s0, z);                      // زوم أُسّي = سرعة إحساس ثابتة
    const a = 0.14 + 0.86 * Math.pow(clamp(z / 0.7), 1.5);      // الاسم يبدأ باهت وينور مع الزوم
    const fill = clamp((z - 0.82) / 0.18);                      // آخر الزوم: الشاشة تتملي لون كامل
    const o = p < 0.9 ? 1 : clamp(1 - (p - 0.9) / 0.1);         // آخر 10%: يخفت وينزل على اللي بعده

    t.style.transform = `translate(${-lx}px,${-ly}px) scale(${s})`;
    t.style.color = `rgba(182,242,58,${a.toFixed(3)})`;
    pin.style.background = `rgba(182,242,58,${fill.toFixed(3)})`;
    pin.style.opacity = String(o);
    pin.style.visibility = o < 0.01 ? 'hidden' : 'visible';
  };

  // ================= باقي الصفحة =================
  govs() { return this.store.db.governorates.filter(g => g.active); }
  cities(): string[] { return this.store.db.governorates.find(g => g.name === this.gov)?.cities ?? []; }
  govIcon(name: string): string { return GOV_ICONS[name] ?? 'location_on'; }
  govCount(name: string): number { return this.store.approvedFields().filter(f => f.governorate === name).length; }
  featured() { return this.store.approvedFields().filter(f => f.featured).concat(this.store.approvedFields().filter(f => !f.featured)).slice(0, 3); }
  matches() { return this.store.db.matches.filter(m => m.status === 'open').slice(0, 6); }
  tournaments(): Tournament[] { return this.store.db.tournaments.filter(t => t.status !== 'finished').slice(0, 2); }
  spotsLeft(t: Tournament): number { return t.maxTeams - t.teams.length; }
  search(): void { this.router.navigate(['/home/fields'], { queryParams: { gov: this.gov || null, city: this.city || null } }); }
  byGov(name: string): void { this.router.navigate(['/home/fields'], { queryParams: { gov: name } }); }
}