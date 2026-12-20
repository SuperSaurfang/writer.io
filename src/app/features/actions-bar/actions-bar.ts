import { Component, computed, inject } from '@angular/core';
import { MatNavList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { SideBarToggleService } from '@app/core/services';
import type { LeftSideBarView, RightSideBarView } from '@app/core/models';

type Action = {
  view: LeftSideBarView | RightSideBarView | null;
  side: 'left' | 'right' | null;
  route: string | null;
};

type ActivityBarAction = {
  icon: string;
  label: string;
  action: Action;
};

const activityBarActions: ActivityBarAction[] = [
  { icon: 'menu_book', label: 'Buchübersicht öffnen oder schließen', action: { view: 'books', side: 'left', route: null } },
  { icon: 'groups', label: 'Charakterübersicht öffnen oder schließen', action: { view: 'characters', side: 'left', route: null } },
  { icon: 'hub', label: 'Beziehungen der Charaktere', action: { view: null, side: null, route: null } },
  { icon: 'search', label: 'Suche öffnen oder schließen', action: { view: 'search', side: 'left', route: null } },
  { icon: 'timeline', label: 'Timeline öffnen', action: { view: null, side: null, route: '/app/timeline' } },
  { icon: 'sticky_note_2', label: 'Notizen öffnen', action: { view: null, side: null, route: null } },
  { icon: 'globe_location_pin', label: 'Worldbuilder öffnen', action: { view: null, side: null, route: null } },
  { icon: 'auto_awesome', label: 'KI-Assistent öffnen oder schließen', action: { view: 'chat', side: 'right', route: null } },
];

@Component({
  selector: 'app-actions-bar',
  imports: [MatIcon, MatNavList, MatListItem, MatTooltip],
  templateUrl: './actions-bar.html',
  styleUrl: './actions-bar.scss',
})
export class ActionsBar {
  readonly actions = computed(() => activityBarActions);
  private readonly router = inject(Router);
  private readonly sideBarToggleService = inject(SideBarToggleService);

  handleActionClick(action: Action): void {
    if (action.route) {
      void this.router.navigate([action.route]);
      return;
    }

    if (action.side && action.view) {
      this.sideBarToggleService.toggleSideBar(action.side, action.view);
      return;
    }
  }
}
