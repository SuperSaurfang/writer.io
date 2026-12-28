import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatHint } from '@angular/material/form-field';
import { CharacterCustomField, CustomFieldFormValue } from '@app/core/models';
import { TextFieldComponent, MultilineTextFieldComponent, BooleanFieldComponent, DateFieldComponent, NumberFieldComponent, SelectFieldComponent } from '@app/shared/custom-fields';

@Component({
  selector: 'app-character-custom-fields',
  templateUrl: './character-custom-fields.component.html',
  styleUrls: ['./character-custom-fields.component.scss'],
  imports: [FormField, MatHint, TextFieldComponent, MultilineTextFieldComponent, BooleanFieldComponent, DateFieldComponent, NumberFieldComponent, SelectFieldComponent]
})
export class CharacterCustomFieldsComponent {
  readonly customFields = input.required<readonly CharacterCustomField[]>();
  readonly customValuesForm = input.required<FieldTree<Record<string, CustomFieldFormValue>>>();

  asString(field: FieldTree<CustomFieldFormValue>): FieldTree<string> {
    return field as FieldTree<string>;
  }

  asNumber(field: FieldTree<CustomFieldFormValue>): FieldTree<number | null> {
    return field as FieldTree<number | null>;
  }

  asBoolean(field: FieldTree<CustomFieldFormValue>): FieldTree<boolean> {
    return field as FieldTree<boolean>;
  }

  asDate(field: FieldTree<CustomFieldFormValue>): FieldTree<Date> {
    return field as FieldTree<Date>;
  }

  asStringArray(field: FieldTree<CustomFieldFormValue>): FieldTree<string[]> {
    return field as FieldTree<string[]>
  }
}
