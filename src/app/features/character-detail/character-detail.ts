import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import type { MatCheckboxChange } from '@angular/material/checkbox';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatOption } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSelect } from '@angular/material/select';
import type { MatSelectChange } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import {
  FormField,
  form,
  type FieldState,
  max,
  maxLength,
  min,
  pattern,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { CharactersService } from '@app/core/services';
import type {
  Character,
  CharacterCustomField,
  CharacterCustomFieldType,
  JsonValue,
  UpdateCharacterRequest,
} from '@app/core/services';
import { firstValueFrom, catchError, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { CreateCustomFieldDialog } from './dialogs/create-custom-field-dialog';
import type { CreateCustomFieldDialogResult } from './dialogs/create-custom-field-dialog';

interface CharacterFormModel {
  firstName: string;
  lastName: string;
  nickname: string;
  age: number | null;
  gender: string;
  appearance: string;
  role: string;
  summary: string;
  motivation: string;
  goals: string;
  dreams: string;
  biography: string;
  customFields: {
    fields: CharacterCustomField[];
  };
}

interface CharacterLoadResult {
  character: Character | null;
  error: string | null;
}

@Component({
  selector: 'app-character-detail',
  imports: [
    FormField,
    MatButton,
    MatCheckbox,
    MatError,
    MatFormField,
    MatHint,
    MatIcon,
    MatIconButton,
    MatInput,
    MatLabel,
    MatOption,
    MatProgressBar,
    MatSelect,
  ],
  templateUrl: './character-detail.html',
  styleUrl: './character-detail.scss',
})
export class CharacterDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly charactersService = inject(CharactersService);
  private readonly dialog = inject(MatDialog);
  private readonly formModel = signal<CharacterFormModel>(emptyFormModel());

  protected readonly character = signal<Character | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly isSaving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly saveError = signal<string | null>(null);
  protected readonly saveMessage = signal<string | null>(null);
  protected readonly customFieldErrors = computed(() =>
    this.formModel().customFields.fields.map((field) =>
      isCustomFieldValueValid(field.type, field.value, field.options)
        ? null
        : 'Bitte gib einen gültigen Feldwert ein.',
    ),
  );
  protected readonly customFieldsValid = computed(() =>
    this.customFieldErrors().every((error) => error === null),
  );
  protected readonly characterForm = form(this.formModel, (path) => {
    required(path.firstName, { message: 'Bitte gib einen Vornamen ein.' });
    pattern(path.firstName, /\S/, { message: 'Der Vorname darf nicht leer sein.' });
    maxLength(path.firstName, 100, {
      message: 'Der Vorname darf höchstens 100 Zeichen lang sein.',
    });
    maxLength(path.lastName, 100, {
      message: 'Der Nachname darf höchstens 100 Zeichen lang sein.',
    });
    maxLength(path.nickname, 100, {
      message: 'Der Spitzname darf höchstens 100 Zeichen lang sein.',
    });
    min(path.age, 0, { message: 'Das Alter darf nicht negativ sein.' });
    max(path.age, 10000, { message: 'Das Alter darf höchstens 10000 betragen.' });
    validate(path.age, ({ value }) =>
      value() === null || Number.isInteger(value())
        ? undefined
        : { kind: 'integer', message: 'Das Alter muss eine ganze Zahl sein.' },
    );
    maxLength(path.gender, 100, { message: 'Das Feld darf höchstens 100 Zeichen lang sein.' });
    maxLength(path.role, 200, { message: 'Die Rolle darf höchstens 200 Zeichen lang sein.' });
    maxLength(path.appearance, 4000, {
      message: 'Das Feld darf höchstens 4000 Zeichen lang sein.',
    });
    maxLength(path.summary, 4000, { message: 'Das Feld darf höchstens 4000 Zeichen lang sein.' });
    maxLength(path.motivation, 4000, {
      message: 'Das Feld darf höchstens 4000 Zeichen lang sein.',
    });
    maxLength(path.goals, 4000, { message: 'Das Feld darf höchstens 4000 Zeichen lang sein.' });
    maxLength(path.dreams, 4000, { message: 'Das Feld darf höchstens 4000 Zeichen lang sein.' });
    maxLength(path.biography, 4000, { message: 'Das Feld darf höchstens 4000 Zeichen lang sein.' });
  });

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => ({
          projectId: params.get('projectId'),
          characterId: params.get('characterId'),
        })),
        distinctUntilChanged(
          (previous, current) =>
            previous.projectId === current.projectId &&
            previous.characterId === current.characterId,
        ),
        tap(() => {
          this.character.set(null);
          this.error.set(null);
          this.saveError.set(null);
          this.saveMessage.set(null);
          this.isLoading.set(true);
        }),
        switchMap(({ projectId, characterId }) => {
          if (!projectId || !characterId) {
            return of<CharacterLoadResult>({
              character: null,
              error: 'Die Charakterroute enthält keine gültige Projekt- oder Charakter-ID.',
            });
          }

          return this.charactersService.getById(projectId, characterId).pipe(
            map((character): CharacterLoadResult => ({ character, error: null })),
            catchError((error: unknown) => {
              console.error('Charakter konnte nicht geladen werden.', error);
              return of<CharacterLoadResult>({
                character: null,
                error: 'Der Charakter konnte nicht geladen werden.',
              });
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ character, error }) => {
        this.character.set(character);
        this.error.set(error);
        this.isLoading.set(false);
        if (character) {
          this.characterForm().reset(toFormModel(character));
        }
      });
  }

  protected save(event: SubmitEvent): void {
    event.preventDefault();
    if (this.isSaving() || this.customFieldErrors().some((error) => error !== null)) {
      return;
    }

    this.clearSaveFeedback();
    void submit(this.characterForm, {
      action: async () => {
        const currentCharacter = this.character();
        if (!currentCharacter) {
          return;
        }

        this.isSaving.set(true);
        try {
          const updatedCharacter = await firstValueFrom(
            this.charactersService.update(
              currentCharacter.projectId,
              currentCharacter.id,
              toUpdateRequest(this.formModel()),
            ),
          );
          if (this.isCurrentCharacter(currentCharacter)) {
            this.character.set(updatedCharacter);
            this.characterForm().reset(toFormModel(updatedCharacter));
            this.saveMessage.set('Änderungen wurden gespeichert.');
          }
        } catch (error: unknown) {
          console.error('Charakter konnte nicht gespeichert werden.', error);
          if (this.isCurrentCharacter(currentCharacter)) {
            this.saveError.set(
              'Der Charakter konnte nicht gespeichert werden. Bitte versuche es erneut.',
            );
          }
        } finally {
          this.isSaving.set(false);
        }
      },
      onInvalid: () => {
        this.characterForm().markAsTouched();
        this.characterForm().focusBoundControl();
      },
    });
  }

  protected firstError<T>(field: FieldState<T>): string | null {
    return field.errors()[0]?.message ?? null;
  }

  protected customFieldError(index: number): string | null {
    return this.customFieldErrors()[index] ?? null;
  }

  protected openCreateCustomFieldDialog(): void {
    if (this.isSaving()) {
      return;
    }

    this.dialog
      .open<CreateCustomFieldDialog, void, CreateCustomFieldDialogResult>(CreateCustomFieldDialog, {
        width: '560px',
        maxWidth: 'calc(100vw - 32px)',
      })
      .afterClosed()
      .subscribe((draft) => {
        if (!draft || this.isSaving()) {
          return;
        }

        const fields = this.formModel().customFields.fields;
        const field: CharacterCustomField = {
          key: createCustomFieldKey(draft.label, fields),
          label: draft.label,
          type: draft.type,
          value: initialCustomFieldValue(draft.type, draft.options),
          order: Math.max(-1, ...fields.map((currentField) => currentField.order)) + 1,
          description: draft.description,
          options: draft.options,
        };

        this.formModel.update((model) => ({
          ...model,
          customFields: { fields: [...model.customFields.fields, field] },
        }));
        this.clearSaveFeedback();
      });
  }

  protected removeCustomField(index: number): void {
    this.formModel.update((model) => ({
      ...model,
      customFields: {
        fields: model.customFields.fields.filter((_, fieldIndex) => fieldIndex !== index),
      },
    }));
    this.clearSaveFeedback();
  }

  protected textValue(value: JsonValue): string {
    return typeof value === 'string' ? value : '';
  }

  protected numberValue(value: JsonValue): string {
    return typeof value === 'number' ? String(value) : '';
  }

  protected clearSaveFeedback(): void {
    this.saveError.set(null);
    this.saveMessage.set(null);
  }

  protected updateCustomText(index: number, event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      this.updateCustomFieldValue(index, target.value);
    }
  }

  protected updateCustomNumber(index: number, event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.updateCustomFieldValue(
        index,
        target.value === '' || Number.isNaN(target.valueAsNumber) ? null : target.valueAsNumber,
      );
    }
  }

  protected updateCustomBoolean(index: number, event: MatCheckboxChange): void {
    this.updateCustomFieldValue(index, event.checked);
  }

  protected updateCustomSelection(index: number, event: MatSelectChange): void {
    if (typeof event.value === 'string') {
      this.updateCustomFieldValue(index, event.value);
    } else if (
      Array.isArray(event.value) &&
      event.value.every((value: unknown) => typeof value === 'string')
    ) {
      this.updateCustomFieldValue(index, event.value);
    }
  }

  protected selectedOptions(value: JsonValue): readonly string[] {
    return Array.isArray(value) && value.every((item): item is string => typeof item === 'string')
      ? value
      : [];
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' }).format(
      new Date(value),
    );
  }

  private updateCustomFieldValue(index: number, value: JsonValue): void {
    this.formModel.update((model) => ({
      ...model,
      customFields: {
        fields: model.customFields.fields.map((field, fieldIndex) =>
          copyCustomField(field, fieldIndex === index ? value : field.value),
        ),
      },
    }));
    this.clearSaveFeedback();
  }

  private isCurrentCharacter(character: Character): boolean {
    const params = this.route.snapshot.paramMap;
    return (
      params.get('projectId') === character.projectId && params.get('characterId') === character.id
    );
  }
}

function emptyFormModel(): CharacterFormModel {
  return {
    firstName: '',
    lastName: '',
    nickname: '',
    age: null,
    gender: '',
    appearance: '',
    role: '',
    summary: '',
    motivation: '',
    goals: '',
    dreams: '',
    biography: '',
    customFields: { fields: [] },
  };
}

function toFormModel(character: Character): CharacterFormModel {
  return {
    firstName: character.firstName,
    lastName: character.lastName ?? '',
    nickname: character.nickname ?? '',
    age: character.age,
    gender: character.gender ?? '',
    appearance: character.appearance ?? '',
    role: character.role ?? '',
    summary: character.summary ?? '',
    motivation: character.motivation ?? '',
    goals: character.goals ?? '',
    dreams: character.dreams ?? '',
    biography: character.biography ?? '',
    customFields: {
      fields: character.customFields.fields.map((field) => copyCustomField(field)),
    },
  };
}

function toUpdateRequest(model: CharacterFormModel): UpdateCharacterRequest {
  return {
    firstName: model.firstName.trim(),
    lastName: model.lastName.trim() || null,
    nickname: model.nickname.trim() || null,
    age: model.age,
    gender: model.gender.trim() || null,
    appearance: model.appearance.trim() || null,
    role: model.role.trim() || null,
    summary: model.summary.trim() || null,
    motivation: model.motivation.trim() || null,
    goals: model.goals.trim() || null,
    dreams: model.dreams.trim() || null,
    biography: model.biography.trim() || null,
    customFields: {
      fields: model.customFields.fields.map((field) => copyCustomField(field)),
    },
  };
}

function copyCustomField(field: CharacterCustomField, value = field.value): CharacterCustomField {
  return {
    key: field.key,
    label: field.label,
    type: field.type,
    value,
    order: field.order,
    description: field.description,
    options: field.options ? [...field.options] : null,
  };
}

function createCustomFieldKey(label: string, fields: readonly CharacterCustomField[]): string {
  const baseKey =
    label
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase()
      .slice(0, 100) || 'field';
  const usedKeys = new Set(fields.map((field) => field.key.toLowerCase()));
  let key = baseKey;
  let suffix = 2;

  while (usedKeys.has(key.toLowerCase())) {
    const suffixText = `_${suffix}`;
    key = `${baseKey.slice(0, 100 - suffixText.length)}${suffixText}`;
    suffix += 1;
  }

  return key;
}

function initialCustomFieldValue(
  type: CharacterCustomFieldType,
  options: readonly string[] | null,
): JsonValue {
  switch (type) {
    case 'text':
    case 'multilineText':
    case 'date':
      return '';
    case 'number':
      return null;
    case 'boolean':
      return false;
    case 'select':
      return options?.[0] ?? '';
    case 'multiSelect':
      return [];
  }
}

function isCustomFieldValueValid(
  type: CharacterCustomFieldType,
  value: JsonValue,
  options: readonly string[] | null,
): boolean {
  switch (type) {
    case 'text':
    case 'multilineText':
      return typeof value === 'string' && value.length <= 4000;
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'date':
      return (
        typeof value === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value))
      );
    case 'boolean':
      return typeof value === 'boolean';
    case 'select':
      return typeof value === 'string' && options?.includes(value) === true;
    case 'multiSelect':
      return (
        Array.isArray(value) &&
        value.every((item) => typeof item === 'string' && options?.includes(item) === true) &&
        new Set(value).size === value.length
      );
  }
}
