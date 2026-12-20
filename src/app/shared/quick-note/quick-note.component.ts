import { Component, OnInit } from '@angular/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-quick-note',
  templateUrl: './quick-note.component.html',
  styleUrls: ['./quick-note.component.scss'],
  imports: [MatMenu, MatMenuTrigger, MatIconButton, MatTooltip, MatIcon]
})
export class QuickNoteComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
