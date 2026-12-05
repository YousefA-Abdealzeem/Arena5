import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-admin-settings',
  templateUrl: './admin-settings.component.html',
  styleUrls: ['./admin-settings.component.css'],
})
export class AdminSettingsComponent {
  s = this.store.db.settings;
  constructor(private store: StoreService, private toast: ToastService) {}
  save(): void { this.store.save(); this.toast.show('تم حفظ الإعدادات ✔'); }
  reset(): void { if (confirm('إعادة تعيين كل البيانات التجريبية؟')) { this.store.reset(); this.s = this.store.db.settings; this.toast.show('تمت إعادة التعيين', 'info'); } }
}
