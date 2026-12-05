import { Component } from '@angular/core';
import { StoreService } from '../../../../core/services/store.service';

@Component({
  selector: 'app-tournaments',
  templateUrl: './tournaments.component.html',
  styleUrls: ['./tournaments.component.css'],
})
export class TournamentsComponent { constructor(public store: StoreService) {} }
