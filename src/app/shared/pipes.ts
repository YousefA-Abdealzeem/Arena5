import { Pipe, PipeTransform } from '@angular/core';

export function hourLabel(h: number): string {
  const x = h % 24;
  if (x === 0) return '12:00 ص';
  if (x < 12) return `${x}:00 ص`;
  if (x === 12) return '12:00 م';
  return `${x - 12}:00 م`;
}

@Pipe({ name: 'hour' })
export class HourPipe implements PipeTransform {
  transform(h: number | null | undefined): string { return h === null || h === undefined ? '' : hourLabel(h); }
}

@Pipe({ name: 'egp' })
export class EgpPipe implements PipeTransform {
  transform(v: number | null | undefined): string { return `${(v ?? 0).toLocaleString('ar-EG')} ج.م`; }
}

@Pipe({ name: 'arDate' })
export class ArDatePipe implements PipeTransform {
  transform(v: string | null | undefined): string {
    if (!v) return '';
    const d = new Date(v + 'T00:00:00');
    return d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
