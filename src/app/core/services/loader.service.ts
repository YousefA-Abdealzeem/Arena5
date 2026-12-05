import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  private count = 0;
  private shownAt = 0;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private subject = new BehaviorSubject<boolean>(false);
  private progressSubject = new BehaviorSubject<number | null>(null);

  loading$ = this.subject.asObservable();
  progress$ = this.progressSubject.asObservable();

  show(): void {
    this.count++;
    if (this.hideTimer) { clearTimeout(this.hideTimer); this.hideTimer = null; }
    if (!this.subject.value) { this.shownAt = Date.now(); this.subject.next(true); }
  }

  hide(): void {
    this.count = Math.max(0, this.count - 1);
    if (this.count > 0) return;
    const wait = Math.max(0, 450 - (Date.now() - this.shownAt));
    this.hideTimer = setTimeout(() => {
      this.subject.next(false);
      this.hideTimer = null;
      setTimeout(() => { if (!this.subject.value) this.progressSubject.next(null); }, 300);
    }, wait);
  }

  setProgress(p: number | null): void { this.progressSubject.next(p); }

  run(task: () => void, ms = 1100): void {
    this.show();
    this.setProgress(0);
    [[60, 28], [ms * 0.4, 60], [ms * 0.75, 88], [ms, 100]].forEach(([t, p]) => setTimeout(() => this.setProgress(p), t));
    setTimeout(() => {
      try { task(); } finally { setTimeout(() => this.hide(), 350); }
    }, ms + 80);
  }
}