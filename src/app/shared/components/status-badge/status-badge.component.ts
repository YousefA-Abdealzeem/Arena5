import { Component, Input } from '@angular/core';
import { STATUS_MAP } from '../../status-map';

@Component({
  selector: 'app-status',
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.css'],
})
export class StatusBadgeComponent {
  @Input() value = '';
  get label(): string { return STATUS_MAP[this.value]?.[0] ?? this.value; }
  get cls(): string { return STATUS_MAP[this.value]?.[1] ?? 'secondary'; }
}
