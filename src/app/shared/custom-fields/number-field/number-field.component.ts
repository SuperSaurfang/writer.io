import { Component, model } from '@angular/core';
import { BaseValueControl } from '../base-field';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
  selector: 'app-number-field',
  templateUrl: './number-field.component.html',
  styleUrls: ['./number-field.component.scss'],
  imports: [MatFormField, MatLabel, MatHint, MatError, MatInput]
})
export class NumberFieldComponent extends BaseValueControl<number | null> {
  readonly value = model<number | null>(null);

  protected onInput(rawValue: string): void {
    if (rawValue.trim() === '') {
      this.value.set(null);
      return;
    }

    const parsed = Number(rawValue);
    this.value.set(Number.isNaN(parsed) ? null : parsed);
  }
}
