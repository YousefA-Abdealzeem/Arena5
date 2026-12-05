import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat',
  templateUrl: './stat-card.component.html',
  styleUrls: ['./stat-card.component.css'],
})
export class StatCardComponent {
  @Input() icon = 'sports_soccer';
  @Input() label = '';
  @Input() value: string | number = 0;
  @Input() color = 'var(--primary)';
}
