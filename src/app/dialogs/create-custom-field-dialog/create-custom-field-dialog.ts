import { Component, inject, signal } from '@angular/core';
import { MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import type { MatSelectChange } from '@angular/material/select';
import {
  FormField,
  form,
  type FieldState,
  maxLength,
  pattern,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import type { CharacterCustomFieldType } from '@app/core/models';
import { DialogActions } from '@app/shared';

interface CustomFieldDraft {
  label: string;
  type: CharacterCustomFieldType;
  description: string;
  options: string;
}

export interface CreateCustomFieldDialogResult {
  label: string;
  type: CharacterCustomFieldType;
  description: string | null;
  options: readonly string[] | null;
}

@Component({
  selector: 'app-create-custom-field-dialog',
  imports: [
    DialogActions,
    FormField,
    MatDialogContent,
    MatDialogTitle,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    MatOption,
    MatSelect,
  ],
  templateUrl: './create-custom-field-dialog.html',
})
export class CreateCustomFieldDialog {
  private readonly dialogRef: MatDialogRef<CreateCustomFieldDialog, CreateCustomFieldDialogResult> = inject(
    MatDialogRef<CreateCustomFieldDialog, CreateCustomFieldDialogResult>,
  );
  private readonly formModel = signal<CustomFieldDraft>(emptyCustomFieldDraft());

  protected readonly customFieldTypeOptions = CUSTOM_FIELD_TYPE_OPTIONS;
  protected readonly customFieldForm = form(this.formModel, (path) => {
    required(path.label, { message: 'Bitte gib einen Feldnamen ein.' });
    pattern(path.label, /\S/, { message: 'Der Feldname darf nicht leer sein.' });
    maxLength(path.label, 100, { message: 'Der Feldname darf höchstens 100 Zeichen lang sein.' });
    maxLength(path.description, 1000, {
      message: 'Die Beschreibung darf höchstens 1000 Zeichen lang sein.',
    });
    validate(path.options, ({ value, valueOf }) => {
      if (!isSelectionFieldType(valueOf(path.type))) {
        return undefined;
      }

      const { error } = parseCustomFieldOptions(value());
      return error ? { kind: 'options', message: error } : undefined;
    });
  });

  protected firstError<T>(field: FieldState<T>): string | null {
    return field.errors()[0]?.message ?? null;
  }

  protected isSelectionFieldType(type: CharacterCustomFieldType): boolean {
    return isSelectionFieldType(type);
  }

  protected setCustomFieldType(event: MatSelectChange): void {
    if (!isCharacterCustomFieldType(event.value)) {
      return;
    }

    this.formModel.update((draft) => ({
      ...draft,
      type: event.value,
      options: isSelectionFieldType(event.value) ? draft.options : '',
    }));
  }

  protected save(event: SubmitEvent): void {
    event.preventDefault();
    void submit(this.customFieldForm, {
      action: async () => {
        const draft = this.formModel();
        const options = isSelectionFieldType(draft.type)
          ? parseCustomFieldOptions(draft.options).options
          : null;

        this.dialogRef.close({
          label: draft.label.trim(),
          type: draft.type,
          description: draft.description.trim() || null,
          options,
        });
      },
      onInvalid: () => {
        this.customFieldForm().markAsTouched();
        this.customFieldForm().focusBoundControl();
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}

function emptyCustomFieldDraft(): CustomFieldDraft {
  return {
    label: '',
    type: 'text',
    description: '',
    options: '',
  };
}

const CUSTOM_FIELD_TYPE_OPTIONS: readonly {
  value: CharacterCustomFieldType;
  label: string;
}[] = [
  { value: 'text', label: 'Text' },
  { value: 'multilineText', label: 'Mehrzeiliger Text' },
  { value: 'number', label: 'Zahl' },
  { value: 'date', label: 'Datum' },
  { value: 'boolean', label: 'Wahr / Falsch' },
  { value: 'select', label: 'Auswahl' },
  { value: 'multiSelect', label: 'Mehrfachauswahl' },
];

function isCharacterCustomFieldType(value: unknown): value is CharacterCustomFieldType {
  return CUSTOM_FIELD_TYPE_OPTIONS.some((option) => option.value === value);
}

function isSelectionFieldType(type: CharacterCustomFieldType): boolean {
  return type === 'select' || type === 'multiSelect';
}

function parseCustomFieldOptions(rawOptions: string): {
  options: string[];
  error: string | null;
} {
  const options = rawOptions.split(',').map((option) => option.trim());
  if (options.length === 1 && options[0] === '') {
    return { options: [], error: 'Gib mindestens eine Auswahlmöglichkeit ein.' };
  }
  if (options.some((option) => option.length === 0)) {
    return { options: [], error: 'Auswahlmöglichkeiten dürfen nicht leer sein.' };
  }
  if (options.length > 100) {
    return { options: [], error: 'Es sind höchstens 100 Auswahlmöglichkeiten erlaubt.' };
  }
  if (options.some((option) => option.length > 200)) {
    return { options: [], error: 'Auswahlmöglichkeiten dürfen höchstens 200 Zeichen lang sein.' };
  }
  if (new Set(options).size !== options.length) {
    return { options: [], error: 'Auswahlmöglichkeiten müssen eindeutig sein.' };
  }
  return { options, error: null };
}
