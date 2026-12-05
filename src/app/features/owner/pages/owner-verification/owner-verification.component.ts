import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';
import { VerificationDoc } from '../../../../core/models/models';

@Component({
  selector: 'app-owner-verification',
  templateUrl: './owner-verification.component.html',
  styleUrls: ['./owner-verification.component.css'],
})
export class OwnerVerificationComponent {
  constructor(private store: StoreService, private ctx: OwnerContext, private toast: ToastService) {}
  docs(): VerificationDoc[] { return this.store.db.verification[this.ctx.ownerId] ?? []; }
  upload(d: VerificationDoc, e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    d.fileName = file.name; d.status = 'pending'; this.store.save();
    this.toast.show('تم رفع المستند وجارٍ المراجعة');
  }
}
