import { Component, input } from '@angular/core';

@Component({
  selector: 'app-dialog-error',
  template: `
    @if (message(); as errorMessage) {
      <p class="dialog-error" role="alert">{{ errorMessage }}</p>
    }
  `,
  styles: `
    .dialog-error {
      color: var(--mat-sys-error);
    }
  `,
})
export class DialogError {
  readonly message = input<string | null>(null);
}
