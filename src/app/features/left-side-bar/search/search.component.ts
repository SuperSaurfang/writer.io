import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { ProjectSearchService } from '@app/core/services';
import type { ProjectSearchResult } from '@app/core/models';
import { SideBarHeaderComponent } from '@app/shared';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  of,
  startWith,
  switchMap,
  tap,
  timer,
} from 'rxjs';

interface SearchInput {
  projectId: string | null;
  query: string;
  retryCount: number;
}

interface SearchHighlightPart {
  text: string;
  highlighted: boolean;
}

@Component({
  selector: 'app-search',
  imports: [
    MatButton,
    MatFormFieldModule,
    MatIcon,
    MatIconButton,
    MatInputModule,
    MatProgressBar,
    RouterLink,
    SideBarHeaderComponent,
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent {
  private readonly router = inject(Router);
  private readonly searchService = inject(ProjectSearchService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly retryCount = signal(0);

  protected readonly searchQuery = signal('');
  protected readonly projectId = signal<string | null>(null);
  protected readonly results = signal<readonly ProjectSearchResult[]>([]);
  protected readonly chapterResults = computed(() =>
    this.results().filter((result) => result.type === 'chapter'),
  );
  protected readonly characterResults = computed(() =>
    this.results().filter((result) => result.type === 'character'),
  );
  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly hasProject = computed(() => this.projectId() !== null);

  constructor() {
    this.projectId.set(this.getActiveProjectId());

    const activeProjectIds = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.getActiveProjectId()),
      startWith(this.getActiveProjectId()),
      distinctUntilChanged(),
    );

    combineLatest([toObservable(this.searchQuery), activeProjectIds, toObservable(this.retryCount)])
      .pipe(
        map(([query, projectId, retryCount]): SearchInput => ({
          projectId,
          query: normalizeQuery(query),
          retryCount,
        })),
        distinctUntilChanged(
          (previous, current) =>
            previous.projectId === current.projectId &&
            previous.query === current.query &&
            previous.retryCount === current.retryCount,
        ),
        tap(({ projectId, query }) => {
          this.projectId.set(projectId);
          this.results.set([]);
          this.error.set(null);
          this.isLoading.set(Boolean(projectId && query.length >= 2));
        }),
        switchMap(({ projectId, query }) =>
          timer(250).pipe(
            switchMap(() => {
              if (!projectId || query.length < 2) {
                return of<readonly ProjectSearchResult[] | null>([]);
              }

              this.isLoading.set(true);
              return this.searchService.search(projectId, query).pipe(
                catchError((error: unknown) => {
                  console.error('Die Projektsuche ist fehlgeschlagen.', error);
                  this.error.set('Die Suche ist fehlgeschlagen. Bitte versuche es erneut.');
                  return of(null);
                }),
              );
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((results) => {
        this.isLoading.set(false);
        if (results !== null) {
          this.results.set(results);
        }
      });
  }

  protected updateSearchQuery(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.searchQuery.set(event.target.value);
      this.results.set([]);
      this.error.set(null);
      this.isLoading.set(
        Boolean(this.projectId() && normalizeQuery(event.target.value).length >= 2),
      );
    }
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
    this.results.set([]);
    this.error.set(null);
    this.isLoading.set(false);
  }

  protected retrySearch(): void {
    this.retryCount.update((count) => count + 1);
  }

  protected highlightParts(text: string): readonly SearchHighlightPart[] {
    const query = normalizeQuery(this.searchQuery());
    if (query.length < 2) {
      return [{ text, highlighted: false }];
    }

    const parts: SearchHighlightPart[] = [];
    const lowerText = text.toLocaleLowerCase();
    const lowerQuery = query.toLocaleLowerCase();
    let start = 0;
    let matchIndex = lowerText.indexOf(lowerQuery, start);

    while (matchIndex >= 0) {
      if (matchIndex > start) {
        parts.push({ text: text.slice(start, matchIndex), highlighted: false });
      }
      parts.push({
        text: text.slice(matchIndex, matchIndex + query.length),
        highlighted: true,
      });
      start = matchIndex + query.length;
      matchIndex = lowerText.indexOf(lowerQuery, start);
    }

    if (start < text.length) {
      parts.push({ text: text.slice(start), highlighted: false });
    }

    return parts.length > 0 ? parts : [{ text, highlighted: false }];
  }

  protected resultRoute(result: ProjectSearchResult): string[] {
    const projectId = this.projectId();
    if (!projectId) {
      return ['/app'];
    }

    if (result.type === 'chapter') {
      return result.bookId
        ? ['/app/write', projectId, 'books', result.bookId, 'chapters', result.id]
        : ['/app/write', projectId];
    }

    return ['/app/character', projectId, result.id];
  }

  protected normalizedSearchQuery(): string {
    return normalizeQuery(this.searchQuery());
  }

  private getActiveProjectId(): string | null {
    let activeRoute = this.router.routerState.snapshot.root;
    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    return activeRoute.paramMap.get('projectId');
  }
}

function normalizeQuery(query: string): string {
  return query.trim().replace(/\s+/g, ' ');
}
