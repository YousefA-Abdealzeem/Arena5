import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { OwnerContext } from '../../owner-context.service';

@Component({
  selector: 'app-owner-settings',
  templateUrl: './owner-settings.component.html',
  styleUrls: ['./owner-settings.component.css'],
})
export class OwnerSettingsComponent {
  deposit = 25; cancel = 12; payMethod = 'فودافون كاش'; payNo = '';
  n = { wa: true, cancel: true, daily: false };
  constructor(private store: StoreService, private ctx: OwnerContext, private toast: ToastService) {
    const f = ctx.fields()[0];
    if (f) { this.deposit = f.depositPercent; this.cancel = f.cancelHours; }
  }
  apply(): void {
    this.ctx.fields().forEach(f => { f.depositPercent = this.deposit; f.cancelHours = this.cancel; });
    this.store.save(); this.toast.show('تم تطبيق السياسة ✔');
  }
  save(): void { localStorage.setItem('owner_prefs_' + this.ctx.ownerId, JSON.stringify({ n: this.n, m: this.payMethod, no: this.payNo })); this.toast.show('تم الحفظ ✔'); }
}
