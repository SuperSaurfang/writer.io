import { Component, OnInit, signal } from '@angular/core';
import { SideBarHeaderComponent } from '@app/shared';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
  imports: [
    SideBarHeaderComponent, 
    MatIcon, 
    MatFormField, 
    MatLabel, 
    FormsModule, 
    MatFormFieldModule, 
    MatFormFieldModule, 
    MatInputModule, 
    FormsModule
  ]
})
export class SearchComponent implements OnInit {

  searchQuery = signal('');

  constructor() { }

  ngOnInit() {
  }

}
