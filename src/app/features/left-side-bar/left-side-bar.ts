import { Component, inject } from '@angular/core';
import { SideBarToggleService } from '@app/core/services';
import { BookOverview } from './book-overview';
import { CharacterOverview } from './character-overview';
import { SearchComponent } from './search/search.component';

@Component({
  selector: 'app-left-side-bar',
  imports: [BookOverview, CharacterOverview, SearchComponent],
  templateUrl: './left-side-bar.html',
  styleUrl: './left-side-bar.scss',
})
export class LeftSideBar {
  private readonly sideBarToggleService = inject(SideBarToggleService);

  protected readonly activeView = this.sideBarToggleService.activeLeftSideBarView;
}
