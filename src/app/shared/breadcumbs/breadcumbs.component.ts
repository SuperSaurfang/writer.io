import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { ProjectSelectorComponent, BookSelectorComponent } from '@app/shared';
import { filter, map, startWith } from 'rxjs';

type BreadcrumbItem =
  { type: 'text'; label: string } | { type: 'project-selector' } | { type: 'book-selector' };

@Component({
  selector: 'app-breadcumbs',
  templateUrl: './breadcumbs.component.html',
  styleUrls: ['./breadcumbs.component.scss'],
  imports: [ProjectSelectorComponent, BookSelectorComponent],
})
export class BreadcumbsComponent {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  breadcrumbs = computed<BreadcrumbItem[]>(() => {
    const url = this.currentUrl();

    if (url.startsWith('/manage')) {
      return this.createManageBreadcumbs(url);
    }

    if (url.startsWith('/app')) {
      return this.createAppBreadcumbs(url);
    }

    return [{ type: 'project-selector' }, { type: 'book-selector' }];
  });

  private createManageBreadcumbs(url: string) {
    const breadcumbs: BreadcrumbItem[] = [{ type: 'text', label: 'Verwaltung' }];
    if (url.includes('projects')) {
      breadcumbs.push({ type: 'text', label: 'Projekte' });
    }
    if (url.includes('settings')) {
      breadcumbs.push({ type: 'text', label: 'Einstellungen' });
    }
    if (url.includes('stats')) {
      breadcumbs.push({ type: 'text', label: 'Statistiken' });
    }
    return breadcumbs;
  }

  private createAppBreadcumbs(url: string) {
    const breadcumbs: BreadcrumbItem[] = [{ type: 'project-selector' }];
    if (url.includes('write')) {
      breadcumbs.push({ type: 'book-selector' });
    }
    if (url.includes('character')) {
      breadcumbs.push({ type: 'text', label: 'Mein Charakter' });
    }
    if (url.includes('timeline')) {
      breadcumbs.push({ type: 'text', label: 'Meine Timeline' });
    }
    return breadcumbs;
  }
}
