import { Component } from '@angular/core';
import { MatActionList, MatListItem } from '@angular/material/list';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-actions-bar',
  imports: [MatIcon, MatActionList, MatListItem],
  templateUrl: './actions-bar.html',
  styleUrl: './actions-bar.scss',
})
export class ActionsBar {}
