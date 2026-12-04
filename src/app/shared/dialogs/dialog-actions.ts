import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogActions } from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-actions',
  imports: [MatButton, MatDialogActions],
  templateUrl: './dialog-actions.html',
})
export class DialogActions {
  readonly primaryLabel = input.required<string>();
  readonly pendingLabel = input('');
  readonly isBusy = input(false);
  readonly isDisabled = input(false);
  readonly submitForm = input(false);
  readonly cancel = output<void>();
  readonly confirm = output<void>();

  protected onPrimaryClick(): void {
    if (!this.submitForm()) {
      this.confirm.emit();
    }
  }
}
