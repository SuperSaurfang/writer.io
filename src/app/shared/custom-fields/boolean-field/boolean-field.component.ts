import { Component, model } from '@angular/core';
import { BaseField } from '../base-field';
import { FormCheckboxControl } from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatHint, MatError } from '@angular/material/form-field';

@Component({
  selector: 'app-boolean-field',
  templateUrl: './boolean-field.component.html',
  styleUrls: ['./boolean-field.component.scss'],
  imports: [MatCheckbox, MatHint, MatError]
})
export class BooleanFieldComponent extends BaseField<boolean> implements FormCheckboxControl {
  checked = model<boolean>(false);
}
