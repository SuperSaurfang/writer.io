import { Component, input, model } from '@angular/core';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { BaseValueControl } from '../base-field';

@Component({
  selector: 'app-multiline-text-field',
  templateUrl: './multiline-text-field.component.html',
  styleUrls: ['./multiline-text-field.component.scss'],
  imports: [MatFormField, MatLabel, MatHint, MatError, MatInput]
})
export class MultilineTextFieldComponent extends BaseValueControl<string> {
  readonly rows = input<number>(4);
  readonly value = model<string>('');
}
