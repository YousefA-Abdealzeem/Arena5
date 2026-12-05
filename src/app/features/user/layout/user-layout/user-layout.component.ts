import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, QueryList, ViewChildren } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService, HOME_BY_ROLE } from '../../../../core/services/auth.service';
import { I18nService } from '../../../../core/services/i18n.service';

interface NavItem { path: string; key: string; fragment?: string; }

@Component({
  selector: 'app-user-layout',
  templateUrl: './user-layout.component.html',
  styleUrls: ['./user-layout.component.css'],
})
export class UserLayoutComponent implements AfterViewInit, OnDestroy {
  menuOpen = false;

  items: NavItem[] = [
    { path: '/home/fields', key: 'navPitches' },
    { path: '/home/matches', key: 'navMatches' },
    { path: '/home/tournaments', key: 'navTournaments' },
    { path: '/home', key: 'navHow', fragment: 'how-it-works' },
  ];
  active = -1;   // الصفحة الحالية
  hover = -1;    // العنصر اللي الماوس عليه
  ind = { x: 0, w: 0, show: false };   // مربع الزجاج

  @ViewChildren('lnk') links!: QueryList<ElementRef<HTMLAnchorElement>>;
  private sub: Subscription;

  constructor(public auth: AuthService, public i18n: I18nService, router: Router) {
    this.setActive(router.url);
    this.sub = router.events.subscribe(e => {
      if (e instanceof NavigationEnd) { this.setActive(e.urlAfterRedirects); setTimeout(() => this.sync()); }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.sync());
    (document as any).fonts?.ready?.then(() => this.sync());
  }
  ngOnDestroy(): void { this.sub.unsubscribe(); }

  private setActive(url: string): void {
    const path = url.split(/[?#]/)[0];
    this.active = this.items.findIndex(i => !i.fragment && (path === i.path || path.startsWith(i.path + '/')));
  }

  /** يحرّك الزجاج لمكان العنصر المستهدف (الهوفر أو الصفحة الحالية) */
  sync(): void {
    const i = this.hover >= 0 ? this.hover : this.active;
    const el = i >= 0 ? this.links?.get(i)?.nativeElement : null;
    if (!el) { this.ind = { ...this.ind, show: false }; return; }
    const pos = { x: el.offsetLeft, w: el.offsetWidth };
    if (!this.ind.show) {
      this.ind = { ...pos, show: false };
      requestAnimationFrame(() => (this.ind = { ...pos, show: true }));
    } else {
      this.ind = { ...pos, show: true };
    }
  }
  over(i: number): void { this.hover = i; this.sync(); }
  leave(): void { this.hover = -1; this.sync(); }
  isLit(i: number): boolean { return (this.hover >= 0 ? this.hover : this.active) === i; }

  toggleLang(): void { this.i18n.toggle(); setTimeout(() => this.sync(), 80); }
  @HostListener('window:resize') onResize(): void { this.sync(); }

  panel(role: string): string { return HOME_BY_ROLE[role as 'user' | 'owner' | 'admin']; }
  initial(name: string): string { return (name || '?').trim().charAt(0).toUpperCase(); }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event): void {
    if (this.menuOpen && !(e.target as HTMLElement).closest('.user-menu')) this.menuOpen = false;
  }
  @HostListener('document:keydown.escape') onEsc(): void { this.menuOpen = false; }
}