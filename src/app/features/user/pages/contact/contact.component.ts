import { Component } from '@angular/core';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css'],
})
export class ContactComponent {
  name = ''; phone = ''; msg = '';
  constructor(private toast: ToastService) {}
  send(): void { this.toast.show('تم إرسال رسالتك، شكرًا لك'); this.name = this.phone = this.msg = ''; }
}
