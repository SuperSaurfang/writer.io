import { booleanAttribute, Component, input, model, OnInit } from '@angular/core';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatSelect, MatOption } from '@angular/material/select';
import { BaseValueControl } from '../base-field';

@Component({
  selector: 'app-select-field',
  templateUrl: './select-field.component.html',
  styleUrls: ['./select-field.component.scss'],
  imports: [MatFormField, MatSelect, MatLabel, MatOption, MatHint, MatError]
})
export class SelectFieldComponent extends BaseValueControl<string | string[] | null> {
  readonly value = model<string | string[] | null>(null);
  options = input<readonly string[] | null>([])
  multiple = input(false, { transform: booleanAttribute });
}
