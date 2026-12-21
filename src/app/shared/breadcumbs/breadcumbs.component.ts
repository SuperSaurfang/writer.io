import { Component, computed, OnInit } from '@angular/core';
import { ProjectSelectorComponent } from '@app/shared';

type BreadcrumbItem =
  | { type: 'text'; label: string }
  | { type: 'project-selector' }
  | { type: 'book-selector' };

@Component({
  selector: 'app-breadcumbs',
  templateUrl: './breadcumbs.component.html',
  styleUrls: ['./breadcumbs.component.scss'],
  imports: [ProjectSelectorComponent],
})
export class BreadcumbsComponent implements OnInit {
  breadcrumbs = computed<BreadcrumbItem[]>(() => {
    return [
      { type: 'project-selector' },
      { type: 'book-selector' },
      { type: 'text', label: 'Benutzer' },
    ];
  });

  constructor() { }

  ngOnInit() {
  }

}
