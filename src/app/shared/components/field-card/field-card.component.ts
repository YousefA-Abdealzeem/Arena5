import { Component, Input } from '@angular/core';
import { Field } from '../../../core/models/models';

@Component({
  selector: 'app-field-card',
  templateUrl: './field-card.component.html',
  styleUrls: ['./field-card.component.css'],
})
export class FieldCardComponent {
  @Input() field!: Field;
}
