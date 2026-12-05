import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BALL } from './ball-geometry';

let uid = 0;

@Component({
  selector: 'app-ball-loader',
  templateUrl: './ball-loader.component.html',
  styleUrls: ['./ball-loader.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BallLoaderComponent {
  @Input() progress: number | null = null;   // 0..100 أو null = مستمر
  @Input() size = 128;
  @Input() label: string | null = null;

  readonly uid = 'bl' + ++uid;
  readonly g = BALL;
  readonly bubbles: [number, number, number, number][] = [
    [38, 2.2, 3.1, 0], [52, 1.5, 2.6, 0.9], [66, 2.6, 3.6, 0.4], [78, 1.4, 2.9, 1.7], [46, 1.2, 2.4, 2.1], [60, 1.8, 3.3, 1.3], [32, 1.3, 2.8, 2.6],
  ];

  get indeterminate(): boolean { return this.progress === null || this.progress === undefined || isNaN(this.progress as number); }
  get p(): number { return this.indeterminate ? 0 : Math.min(100, Math.max(0, this.progress as number)); }
  get level(): string { return `translateY(${(118 - this.p * 1.2).toFixed(2)}px)`; }
  get glow(): number { return 0.25 + 0.65 * (this.p / 100); }
}