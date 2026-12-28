import { Component, model } from '@angular/core';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { BaseValueControl } from '../base-field';

@Component({
  selector: 'app-text-field',
  templateUrl: './text-field.component.html',
  styleUrls: ['./text-field.component.scss'],
  imports: [MatFormField, MatLabel, MatHint, MatError, MatInput]
})
export class TextFieldComponent extends BaseValueControl<string> {
  readonly value = model<string>('');
}
