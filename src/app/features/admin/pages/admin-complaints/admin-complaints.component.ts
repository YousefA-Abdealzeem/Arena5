import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Complaint } from '../../../../core/models/models';

@Component({
  selector: 'app-admin-complaints',
  templateUrl: './admin-complaints.component.html',
  styleUrls: ['./admin-complaints.component.css'],
})
export class AdminComplaintsComponent {
  replies: Record<string, string> = {};
  constructor(public store: StoreService, private toast: ToastService) {}
  resolve(c: Complaint): void { c.reply = this.replies[c.id] || 'تمت المعالجة'; c.status = 'resolved'; this.store.save(); this.toast.show('تم حل الشكوى ✔'); }
}
