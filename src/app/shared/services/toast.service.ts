import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  items: { id: number; text: string; type: string }[] = [];
  private n = 0;
  show(text: string, type: 'success' | 'danger' | 'info' = 'success'): void {
    const id = ++this.n;
    this.items.push({ id, text, type });
    setTimeout(() => (this.items = this.items.filter(i => i.id !== id)), 3200);
  }
}
