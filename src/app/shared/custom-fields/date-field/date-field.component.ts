import { Component, model, ModelSignal, OnInit } from '@angular/core';
import { BaseValueControl } from '../base-field';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput, MatSuffix } from '@angular/material/input';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';

@Component({
  selector: 'app-date-field',
  templateUrl: './date-field.component.html',
  styleUrls: ['./date-field.component.scss'],
  imports: [MatFormField, MatLabel, MatHint, MatError, MatInput, MatDatepicker, MatDatepickerInput, MatDatepickerToggle, MatSuffix]
})
export class DateFieldComponent extends BaseValueControl<Date | null> {
  readonly value = model<Date | null>(null);
}
