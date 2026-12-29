import { Component, contentChildren, input, OnInit } from '@angular/core';
import { SideBarListItemComponent } from './side-bar-list-item';

@Component({
  selector: 'app-side-bar-list',
  templateUrl: './side-bar-list.component.html',
  styleUrls: ['./side-bar-list.component.scss']
})
export class SideBarListComponent {
  readonly items = contentChildren(SideBarListItemComponent); 
  message = input<string>('Keine Daten vorhanden')
  
}
